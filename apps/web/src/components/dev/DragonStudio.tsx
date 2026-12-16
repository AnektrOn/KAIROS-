"use client";

import * as React from "react";
import { KairosHeroSpecimen } from "@/components/landing/KairosHeroSpecimen";
import {
  DRAGON_KEYS,
  DRAGON_KEYS_TALL,
  DRAGON_SCENE_LABELS,
  formatDragonKeysExport,
  type DragonKey,
} from "@/lib/dragonKeys";

function cloneKeys(keys: DragonKey[]): DragonKey[] {
  return keys.map((k) => ({ ...k }));
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="grid gap-1 text-[11px] tracking-wide text-[#b6b095]">
      <span className="flex justify-between gap-3">
        <span className="uppercase opacity-70">{label}</span>
        <span className="font-mono text-[#c83e2b]">{value.toFixed(3)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#c83e2b]"
      />
    </label>
  );
}

/**
 * Dev pose editor on top of the real landing specimen (same copy + layout).
 */
export function DragonStudio() {
  const [scene, setScene] = React.useState(0);
  const [keys, setKeys] = React.useState(() => cloneKeys(DRAGON_KEYS));
  const [tallKeys, setTallKeys] = React.useState(() =>
    DRAGON_KEYS_TALL.map((k) => ({ ...k })),
  );
  const [portrait, setPortrait] = React.useState(false);
  const [copied, setCopied] = React.useState<"scene" | "all" | null>(null);
  const [panelOpen, setPanelOpen] = React.useState(true);

  const pose: DragonKey = React.useMemo(() => {
    const base = keys[scene] ?? DRAGON_KEYS[0];
    return portrait ? { ...base, ...tallKeys[scene] } : { ...base };
  }, [keys, tallKeys, scene, portrait]);

  const patchPose = React.useCallback(
    (partial: Partial<DragonKey>) => {
      if (portrait) {
        setTallKeys((prev) => {
          const next = prev.map((k) => ({ ...k }));
          next[scene] = { ...next[scene], ...partial };
          return next;
        });
        return;
      }
      setKeys((prev) => {
        const next = cloneKeys(prev);
        next[scene] = { ...next[scene], ...partial };
        return next;
      });
    },
    [portrait, scene],
  );

  const exportAll = formatDragonKeysExport(keys, tallKeys);
  const exportScene = JSON.stringify(
    {
      scene,
      label: DRAGON_SCENE_LABELS[scene],
      mode: portrait ? "portrait" : "landscape",
      key: pose,
    },
    null,
    2,
  );

  const copy = async (kind: "scene" | "all") => {
    const text = kind === "scene" ? exportScene : exportAll;
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="relative min-h-dvh bg-[#1e1d1b]">
      <KairosHeroSpecimen
        keysOverride={keys}
        keysTallOverride={tallKeys}
        forceCoord={scene}
        forceTall={portrait}
        sceneScroll={0}
        onForceScene={setScene}
        onPosePatch={patchPose}
      />

      <button
        type="button"
        onClick={() => setPanelOpen((v) => !v)}
        className="fixed bottom-4 right-4 z-50 rounded-full bg-[#c83e2b] px-4 py-2 text-[11px] uppercase tracking-wide text-[#f7f4ee] shadow-lg lg:hidden"
      >
        {panelOpen ? "Masquer panel" : "Poses"}
      </button>

      <aside
        className={`fixed bottom-0 right-0 z-40 flex max-h-[70dvh] w-full flex-col gap-3 overflow-auto border-t border-kairos-glass bg-[#161513]/96 p-4 backdrop-blur-md transition lg:bottom-4 lg:right-4 lg:max-h-[calc(100dvh-2rem)] lg:w-[340px] lg:rounded-2xl lg:border ${
          panelOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0 lg:pointer-events-auto lg:translate-y-0 lg:opacity-100"
        }`}
      >
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#c83e2b]">Dev · même contenu landing</p>
          <h1 className="mt-1 text-lg text-[#f7f4ee]">Poses dragon / scène</h1>
          <p className="mt-1 text-[11px] leading-relaxed text-[#b6b095]/80">
            Drag = spin / élévation · Shift+drag = ox / oy · Molette = taille. Puis copie le JSON ici.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DRAGON_SCENE_LABELS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setScene(i)}
              className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wide transition ${
                scene === i
                  ? "bg-[#c83e2b] text-[#f7f4ee]"
                  : "border border-kairos-glass text-[#b6b095] hover:border-[#c83e2b]/50"
              }`}
            >
              {String(i + 1).padStart(2, "0")} {label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-[11px] text-[#b6b095]">
          <input
            type="checkbox"
            checked={portrait}
            onChange={(e) => setPortrait(e.target.checked)}
            className="accent-[#c83e2b]"
          />
          Éditer set portrait (KEYS_TALL)
        </label>

        <div className="grid gap-2.5 rounded-xl border border-kairos-glass p-3">
          <Slider label="spin (rad)" value={pose.spin} min={-6.3} max={6.3} step={0.01} onChange={(v) => patchPose({ spin: v })} />
          <Slider label="el (°)" value={pose.el} min={-89} max={89} step={0.5} onChange={(v) => patchPose({ el: v })} />
          <Slider label="size" value={pose.size} min={0.08} max={2.4} step={0.01} onChange={(v) => patchPose({ size: v })} />
          <Slider label="ox" value={pose.ox} min={-1.2} max={1.2} step={0.01} onChange={(v) => patchPose({ ox: v })} />
          <Slider label="oy" value={pose.oy} min={-1.2} max={1.2} step={0.01} onChange={(v) => patchPose({ oy: v })} />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void copy("scene")}
            className="rounded-full bg-[#c83e2b] px-3 py-2 text-[10px] uppercase tracking-wide text-[#f7f4ee]"
          >
            {copied === "scene" ? "Scène copiée" : "Copier scène"}
          </button>
          <button
            type="button"
            onClick={() => void copy("all")}
            className="rounded-full border border-kairos-glass px-3 py-2 text-[10px] uppercase tracking-wide text-[#b6b095]"
          >
            {copied === "all" ? "Tout copié" : "Copier les 6"}
          </button>
          <button
            type="button"
            onClick={() => {
              setKeys(cloneKeys(DRAGON_KEYS));
              setTallKeys(DRAGON_KEYS_TALL.map((k) => ({ ...k })));
            }}
            className="rounded-full border border-kairos-glass px-3 py-2 text-[10px] uppercase tracking-wide text-[#b6b095]/70"
          >
            Reset
          </button>
        </div>

        <pre className="max-h-40 overflow-auto rounded-lg bg-[#121110] p-3 font-mono text-[10px] leading-relaxed text-[#b6b095]/90">
          {exportScene}
        </pre>
        <details className="text-[10px] text-[#b6b095]/70">
          <summary className="cursor-pointer uppercase tracking-wide">Export complet</summary>
          <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-[#121110] p-3 font-mono leading-relaxed">
            {exportAll}
          </pre>
        </details>
      </aside>
    </div>
  );
}
