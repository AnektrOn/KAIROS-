"use client";

import { useRef, useState } from "react";
import { padXYToLine } from "@kairos/yijing-core/browser";
import type { LineValue } from "@kairos/yijing-contracts";

export function TouchPad2D({
  floorIndex,
  onPick,
}: {
  floorIndex: number;
  onPick: (line: LineValue) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ x: number; y: number } | null>(null);

  const handle = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 2 - 1;
    const y = ((clientY - r.top) / r.height) * 2 - 1;
    setMark({ x, y });
    onPick(padXYToLine(x, y));
  };

  return (
    <div className="space-y-2">
      <p className="text-xs text-kairos-muted text-center">
        L{floorIndex + 1} — horizontal Yin↔Yang · vertical stable↔bascule
      </p>
      <div
        ref={ref}
        className="mirai-card relative h-48 w-full touch-none md:h-56 lg:max-h-72 lg:h-64"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          handle(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons) handle(e.clientX, e.clientY);
        }}
      >
        {mark && (
          <span
            className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-kairos-yang bg-kairos-yang/30"
            style={{
              left: `${((mark.x + 1) / 2) * 100}%`,
              top: `${((mark.y + 1) / 2) * 100}%`,
            }}
          />
        )}
      </div>
    </div>
  );
}