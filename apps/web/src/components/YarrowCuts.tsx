"use client";

import { useState } from "react";

export function YarrowCuts({ onComplete }: { onComplete: (cuts: number[]) => void }) {
  const [cuts, setCuts] = useState([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]);
  const [step, setStep] = useState(0);
  const cut = cuts[step]!;

  return (
    <div className="space-y-4">
      <p className="text-sm text-kairos-muted">
        Coupe {step + 1} / 6 — glisse pour trancher le faisceau de 49 tiges.
      </p>
      <div className="mirai-card relative h-32 overflow-hidden border-kairos-yang/30">
        <div
          className="absolute inset-y-0 left-0 bg-kairos-yang/25 border-r-2 border-kairos-mutant"
          style={{ width: `${cut * 100}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-1 bg-kairos-mutant shadow-lg"
          style={{ left: `calc(${cut * 100}% - 2px)` }}
        />
      </div>
      <input
        type="range"
        className="kairos-range w-full"
        min={5}
        max={95}
        value={Math.round(cut * 100)}
        onChange={(e) => {
          const next = [...cuts];
          next[step] = Number(e.target.value) / 100;
          setCuts(next);
        }}
      />
      <p className="text-center text-xs text-kairos-yin">{Math.round(cut * 100)} % — gauche</p>
      <button
        type="button"
        className="mirai-btn-primary mirai-touch-target w-full py-3.5 text-sm"
        onClick={() => {
          if (step >= 5) onComplete(cuts);
          else setStep(step + 1);
        }}
      >
        {step >= 5 ? "Compléter le tirage" : "Couper"}
      </button>
    </div>
  );
}