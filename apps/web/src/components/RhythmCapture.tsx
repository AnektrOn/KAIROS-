"use client";

import { useRef, useState } from "react";

export function RhythmCapture({
  onComplete,
  disabled,
}: {
  onComplete: (holdMs: number, tapIntervalMs: number | null) => void;
  disabled?: boolean;
}) {
  const pressStart = useRef<number | null>(null);
  const lastTap = useRef<number | null>(null);
  const [pulse, setPulse] = useState(false);

  const finish = (holdMs: number, gap: number | null) => {
    setPulse(true);
    window.setTimeout(() => setPulse(false), 200);
    onComplete(holdMs, gap);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(e) => {
        if (disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        pressStart.current = performance.now();
      }}
      onPointerUp={() => {
        if (disabled || pressStart.current === null) return;
        const holdMs = performance.now() - pressStart.current;
        pressStart.current = null;
        const now = performance.now();
        let gap: number | null = null;
        if (lastTap.current !== null) {
          gap = now - lastTap.current;
        }
        lastTap.current = now;
        finish(holdMs, gap);
      }}
      onPointerLeave={() => {
        if (pressStart.current !== null) {
          const holdMs = performance.now() - pressStart.current;
          pressStart.current = null;
          finish(holdMs, null);
        }
      }}
      className={`mx-auto flex h-40 w-40 items-center justify-center rounded-full border-2 transition-all touch-none select-none ${
        pulse ? "scale-95 border-kairos-mutant" : "border-kairos-yang"
      } ${disabled ? "opacity-40" : "active:bg-kairos-yang/10"}`}
      aria-label="Maintenir ou taper à votre rythme"
    >
      <span className="text-center text-xs text-kairos-muted px-4 leading-snug">
        Maintenir
        <br />
        ou double-tap
      </span>
    </button>
  );
}