"use client";

import type { LineValue } from "@kairos/yijing-contracts";

function lineStyle(v: LineValue) {
  if (v === 9 || v === 6) return "var(--kairos-mutant)";
  if (v === 7) return "var(--kairos-yang)";
  return "var(--kairos-yin)";
}

export function LiveHexStrip({ lines }: { lines: LineValue[] }) {
  const ordered = [...lines].reverse();
  return (
    <div className="mirai-card space-y-2 p-3">
      <p className="text-[10px] uppercase tracking-widest text-kairos-muted text-center">
        Aperçu live — haut dehors
      </p>
      {ordered.map((v, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-[10px] text-kairos-muted w-6">L{6 - i}</span>
          <div
            className="h-2 flex-1 rounded-full"
            style={{ backgroundColor: lineStyle(v) }}
          />
        </div>
      ))}
    </div>
  );
}