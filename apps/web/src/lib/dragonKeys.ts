/**
 * Camera / pose keyframes for the landing dragon (one per scroll scene).
 * Tune live on `/dev/dragon`, then paste the exported JSON here.
 */

export type DragonKey = {
  /** Yaw of the model about Y, radians */
  spin: number;
  /** Camera elevation, degrees; +90 looks straight down */
  el: number;
  /** Model radius as a fraction of the stage's short side */
  size: number;
  /** Where the heart lands, in clip space (-1..1, +y up) */
  ox: number;
  oy: number;
  /** Legacy flower stem visibility (unused by the GLB path) */
  stem: number;
};

export const DRAGON_SCENE_LABELS = [
  "Seuil",
  "Carte",
  "Méthode",
  "Posture",
  "Levier",
  "Agir",
] as const;

export const DRAGON_KEYS: DragonKey[] = [
  // Seuil
  { spin: 0.17, el: -14, size: 1.93, ox: 0.4, oy: 0.23, stem: 1 },
  // Carte
  { spin: 5.57, el: 3, size: 0.4, ox: -0.03, oy: 0, stem: 0 },
  // Méthode
  { spin: 5.5, el: -7, size: 1.08, ox: 1.2, oy: 0.05, stem: 0.3 },
  // Posture
  { spin: 0.66, el: 1, size: 1.18, ox: -1.2, oy: -0.34, stem: 0.06 },
  // Levier
  { spin: 6.13, el: -15, size: 0.59, ox: 1.2, oy: 0.2, stem: 1 },
  // Agir
  { spin: 0.59, el: 9.5, size: 1.24, ox: 0.53, oy: -0.95, stem: 0.04 },
];

/** Portrait overrides — merge onto DRAGON_KEYS when stage is tall. */
export const DRAGON_KEYS_TALL: Partial<DragonKey>[] = [
  { size: 0.9, oy: 0.36 },
  { size: 0.56 },
  { size: 0.34, oy: 0.44 },
  { size: 0.95, oy: -0.2 },
  { size: 0.86, ox: 0.5, oy: 0.46 },
  { size: 0.96, oy: 1.0 },
];

export function formatDragonKeysExport(keys: DragonKey[], tall?: Partial<DragonKey>[]) {
  return JSON.stringify(
    {
      keys,
      keysTall: tall ?? DRAGON_KEYS_TALL,
      labels: [...DRAGON_SCENE_LABELS],
    },
    null,
    2,
  );
}
