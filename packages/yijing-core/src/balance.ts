import type { YinYangBalance } from "./types.js";

export function computeYinYangBalance(bits: number[]): YinYangBalance {
  const yang = bits.reduce((a, b) => a + b, 0);
  const yin = 6 - yang;
  const perfect =
    bits.join(",") === "1,0,1,0,1,0" || bits.join(",") === "0,1,0,1,0,1";
  return {
    yang_count: yang,
    yin_count: yin,
    yang_pct: Math.round((yang / 6) * 100),
    yin_pct: Math.round((yin / 6) * 100),
    perfect_alternation: perfect,
    gap_to_balance: gapToPerfectAlternation(bits),
  };
}

export function gapToPerfectAlternation(bits: number[]): number {
  const targets = [
    [1, 0, 1, 0, 1, 0],
    [0, 1, 0, 1, 0, 1],
  ];
  let min = 6;
  for (const target of targets) {
    let d = 0;
    for (let i = 0; i < 6; i++) {
      if (bits[i] !== target[i]) d++;
    }
    min = Math.min(min, d);
  }
  return min;
}