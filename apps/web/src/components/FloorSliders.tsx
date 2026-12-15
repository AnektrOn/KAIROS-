"use client";

import { FLOOR_SLIDER_KEYWORDS } from "@kairos/yijing-ui-labels";
import { sliderPositionToLine } from "@kairos/yijing-core/browser";
import type { LineValue } from "@kairos/yijing-contracts";
import { LiveHexStrip } from "./LiveHexStrip";

const DEFAULT = [0, 0, 0, 0, 0, 0];

export function FloorSliders({
  positions,
  onChange,
  onConfirm,
}: {
  positions: number[];
  onChange: (next: number[]) => void;
  onConfirm: (lines: LineValue[]) => void;
}) {
  const pos = positions.length === 6 ? positions : DEFAULT;

  const lines = pos.map((p) => sliderPositionToLine(p)) as LineValue[];

  return (
    <div className="space-y-4">
      <LiveHexStrip lines={lines} />
      {pos.map((p, i) => (
        <div key={i} className="space-y-1">
          <div className="flex justify-between text-xs text-kairos-muted">
            <span>
              L{i + 1} · {FLOOR_SLIDER_KEYWORDS[i + 1]}
            </span>
            <span>{p < -0.62 ? "Yin ○" : p > 0.62 ? "Yang ×" : p < 0 ? "Yin" : "Yang"}</span>
          </div>
          <input
            type="range"
            min={-100}
            max={100}
            value={Math.round(p * 100)}
            onChange={(e) => {
              const next = [...pos];
              next[i] = Number(e.target.value) / 100;
              onChange(next);
            }}
            className="w-full h-8 accent-kairos-yang touch-pan-x"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onConfirm(lines)}
        className="mirai-btn-primary mirai-touch-target w-full py-3.5 text-sm"
      >
        Valider les 6 étages
      </button>
    </div>
  );
}