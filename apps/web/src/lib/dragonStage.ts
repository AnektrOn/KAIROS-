import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const DRACO_DECODER =
  "https://www.gstatic.com/draco/versioned/decoders/1.5.7/";

export type DragonFrame = {
  W: number;
  H: number;
  dpr: number;
  /** Yaw from scroll keyframes only — no idle spin. */
  spin: number;
  /** Camera elevation, degrees; +90 looks straight down */
  el: number;
  /** Model radius as a fraction of the stage's short side */
  size: number;
  /** Heart offset in clip space (-1..1, +y up) */
  ox: number;
  oy: number;
  crimson: string;
  bloom: number;
};

export type DragonStage = {
  radius: number;
  ready: boolean;
  render: (f: DragonFrame) => void;
  dispose: () => void;
};

export type DragonLoadProgress = {
  loaded: number;
  total: number;
  /** 0..1 when total is known, else indeterminate */
  ratio: number | null;
};

function hexColor(hex: string) {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return Number.isNaN(n) ? 0xc83e2b : n;
}

/**
 * Three.js stage that draws a GLB into an existing canvas, driven by the same
 * scroll camera language as Lycoris (spin / elevation / size / ox / oy).
 * Materials are left as authored — no chrome remapping.
 */
export async function createDragonStage(
  canvas: HTMLCanvasElement,
  modelUrl: string,
  onProgress?: (p: DragonLoadProgress) => void,
): Promise<DragonStage> {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 200);

  const hemi = new THREE.HemisphereLight(0xfff2e8, 0x1e1d1b, 0.55);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-2.4, 4.2, 3.2);
  const fill = new THREE.DirectionalLight(0xffc9b8, 0.4);
  fill.position.set(3.2, 0.8, 1.5);
  const rim = new THREE.DirectionalLight(0xff3b2f, 0.55);
  rim.position.set(1.2, 2.4, -3.5);
  scene.add(hemi, key, fill, rim);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const draco = new DRACOLoader();
  draco.setDecoderPath(DRACO_DECODER);
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  const gltf = await new Promise<Awaited<ReturnType<typeof loader.loadAsync>>>((resolve, reject) => {
    loader.load(
      modelUrl,
      resolve,
      (ev) => {
        const total = ev.total || 0;
        onProgress?.({
          loaded: ev.loaded,
          total,
          ratio: total > 0 ? Math.min(1, ev.loaded / total) : null,
        });
      },
      reject,
    );
  });
  draco.dispose();

  const model = gltf.scene;
  model.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
  });

  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const sizeVec = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z) || 1;
  model.position.sub(center);
  model.position.y += sizeVec.y * 0.05;
  pivot.add(model);

  const radius = maxDim * 0.52;
  let disposed = false;
  const rimLight = rim;

  return {
    radius,
    ready: true,
    render(f) {
      if (disposed) return;
      const w = Math.max(1, Math.round(f.W * f.dpr));
      const h = Math.max(1, Math.round(f.H * f.dpr));
      if (canvas.width !== w || canvas.height !== h) {
        renderer.setPixelRatio(1);
        renderer.setSize(w, h, false);
      }
      camera.aspect = f.W / Math.max(1, f.H);
      camera.updateProjectionMatrix();

      const fov = (30 * Math.PI) / 180;
      const minDim = Math.min(f.W, f.H);
      const dist = (radius * f.H) / (Math.max(0.08, f.size) * minDim * Math.tan(fov / 2));
      const el = Math.max(-88, Math.min(88, f.el)) * (Math.PI / 180);

      const target = new THREE.Vector3(-f.ox * radius * 0.55, f.oy * radius * 0.55, 0);
      camera.position.set(
        target.x,
        target.y + Math.sin(el) * dist,
        target.z + Math.cos(el) * dist,
      );
      camera.near = Math.max(0.05, dist - radius * 4);
      camera.far = dist + radius * 6;
      camera.updateProjectionMatrix();
      camera.lookAt(target);

      // Scroll keyframe yaw only — no pointer tilt, no idle spin.
      pivot.rotation.y = f.spin;
      pivot.rotation.x = 0;
      pivot.scale.setScalar(0.92 + 0.08 * f.bloom);

      rimLight.color.setHex(hexColor(f.crimson));
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      pivot.clear();
      model.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) mat?.dispose?.();
      });
      renderer.dispose();
    },
  };
}
