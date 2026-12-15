"use client";

import { useRef, useState } from "react";
import type { BreathCycle } from "@kairos/yijing-core/browser";

type BreathStage = "ready" | "inhaling" | "exhaling";

export function BreathCapture({
  onComplete,
}: {
  onComplete: (cycles: BreathCycle[]) => void;
}) {
  const [cycles, setCycles] = useState<BreathCycle[]>([]);
  const [stage, setStage] = useState<BreathStage>("ready");
  const startRef = useRef(0);
  const inhaleRef = useRef(0);

  const finishExhale = () => {
    const exhaleMs = Math.max(250, performance.now() - startRef.current);
    const inhaleMs = Math.max(250, inhaleRef.current);
    if (typeof navigator !== "undefined") navigator.vibrate?.(12);
    const next = [...cycles, { inhaleMs, exhaleMs }];
    setCycles(next);
    setStage("ready");
    if (next.length >= 3) onComplete(next);
  };

  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-kairos-muted">
        Cycle {Math.min(cycles.length + 1, 3)} / 3 —{" "}
        {stage === "ready" && "maintiens appuyé le temps de ton inspiration."}
        {stage === "inhaling" && "inspire… relâche pour commencer l’expiration."}
        {stage === "exhaling" && "expire… appuie quand ton souffle s’achève."}
      </p>

      <div className="flex justify-center gap-2">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`h-2 w-8 rounded-full transition-colors ${
              i < cycles.length
                ? "bg-kairos-yang"
                : i === cycles.length
                  ? "bg-kairos-yin"
                  : "mirai-ink-fill"
            }`}
          />
        ))}
      </div>

      <button
        type="button"
        aria-label="Capteur de souffle"
        className={`mx-auto flex h-44 w-44 select-none touch-none items-center justify-center rounded-full border-2 text-sm transition-transform duration-500 ${
          stage === "inhaling"
            ? "scale-110 border-kairos-yang bg-kairos-yang/12 text-kairos-text"
            : stage === "exhaling"
              ? "scale-95 border-kairos-yin mirai-ink-fill text-kairos-text"
              : "scale-100 border-kairos-line bg-kairos-panel text-kairos-muted hover:border-kairos-yang"
        }`}
        onPointerDown={(e) => {
          if (stage === "exhaling") {
            finishExhale();
            return;
          }
          e.currentTarget.setPointerCapture?.(e.pointerId);
          startRef.current = performance.now();
          setStage("inhaling");
          if (typeof navigator !== "undefined") navigator.vibrate?.(8);
        }}
        onPointerUp={() => {
          if (stage !== "inhaling") return;
          inhaleRef.current = Math.max(250, performance.now() - startRef.current);
          startRef.current = performance.now();
          setStage("exhaling");
        }}
        onPointerCancel={() => {
          if (stage === "inhaling") setStage("ready");
        }}
      >
        {stage === "ready" && "Inspire (maintenir)"}
        {stage === "inhaling" && "Inspiration…"}
        {stage === "exhaling" && "Fin d’expire (taper)"}
      </button>

      {cycles.length > 0 && (
        <p className="text-[11px] text-kairos-muted">
          Dernier cycle : inspire {(cycles[cycles.length - 1]!.inhaleMs / 1000).toFixed(1)}s · expire{" "}
          {(cycles[cycles.length - 1]!.exhaleMs / 1000).toFixed(1)}s
        </p>
      )}
    </div>
  );
}