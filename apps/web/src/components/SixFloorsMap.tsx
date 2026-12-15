"use client";

import { FLOOR_METAPHORS, FLOOR_SLIDER_KEYWORDS } from "@kairos/yijing-ui-labels";
import type { EngineReading } from "@kairos/yijing-core/browser";

function lineColor(mutating: boolean, bit: number) {
  if (mutating) return "var(--kairos-mutant)";
  return bit === 1 ? "var(--kairos-yang)" : "var(--kairos-yin)";
}

function FloorColumn({
  label,
  bits,
  mutating,
  side,
}: {
  label: string;
  bits: number[];
  mutating: number[];
  side: "primary" | "transformed";
}) {
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-center text-xs font-medium text-kairos-text">{label}</p>
      <div className="mirai-card flex flex-col-reverse gap-3 p-3">
        {bits.map((b, i) => {
          const pos = i + 1;
          const isMut = mutating.includes(pos);
          const keyword = FLOOR_SLIDER_KEYWORDS[pos];
          return (
            <button
              key={`${side}-${pos}`}
              type="button"
              title={FLOOR_METAPHORS[pos]}
              className="group flex items-center gap-2 text-left"
            >
              <span
                className="h-2.5 flex-1 rounded-full transition-opacity group-hover:opacity-80"
                style={{ backgroundColor: lineColor(isMut, b) }}
              />
              <span className="w-[4.5rem] text-right text-[10px] leading-tight text-kairos-muted">
                {keyword}
                {isMut ? (
                  <span className="block text-kairos-mutant font-medium">change</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SixFloorsMap({ reading }: { reading: EngineReading }) {
  const prim = reading.primary.bits;
  const trans =
    reading.transformed?.bits ??
    reading.primary.bits.map((b, i) =>
      reading.mutating_positions.includes(i + 1) ? 1 - b : b,
    );

  return (
    <section className="space-y-3">
      <p className="text-sm text-kairos-text/90">
        Six étages du bas (toi) au haut (le dehors). Les barres{" "}
        <span className="text-kairos-mutant">change</span> indiquent ce qui bascule.
      </p>
      <div className="flex gap-3">
        <FloorColumn
          label="Maintenant"
          bits={prim}
          mutating={reading.mutating_positions}
          side="primary"
        />
        <FloorColumn
          label="Après bascule"
          bits={trans}
          mutating={reading.mutating_positions}
          side="transformed"
        />
      </div>
    </section>
  );
}