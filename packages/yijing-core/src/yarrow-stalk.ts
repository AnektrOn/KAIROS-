import type { LineValue } from "./types.js";

export const YARROW_LINE_DISTRIBUTION = {
  6: 1 / 16,
  7: 5 / 16,
  8: 7 / 16,
  9: 3 / 16,
} as const;

function clampAlpha(a: number): number {
  return Math.min(0.95, Math.max(0.05, a));
}

function stalkRem(n: number): number {
  const r = n % 4;
  return r === 0 ? 4 : r;
}

/** Une manche des 3 du rituel Zhou pour une ligne. */
function oneChange(stalks: number, alpha: number): number {
  const left = 1 + Math.floor((stalks - 1) * clampAlpha(alpha));
  const right = stalks - left;
  const removed = 1 + stalkRem(left) + stalkRem(right);
  return stalks - removed;
}

const STALKS_TO_LINE: Record<number, LineValue> = {
  24: 9,
  28: 8,
  32: 7,
  36: 6,
};

/** 3 changements → valeur 6/7/8/9 pour une ligne. */
export function lineFromThreeChanges(
  stalksIn: number,
  alphas: [number, number, number],
): { line: LineValue; stalksOut: number } {
  let s = stalksIn;
  for (const a of alphas) {
    s = oneChange(s, a);
  }
  let line = STALKS_TO_LINE[s];
  if (!line) {
    const targets: readonly number[] = [24, 28, 32, 36];
    let best = targets[0]!;
    let bestD = Infinity;
    for (const t of targets) {
      const d = Math.abs(t - s);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    line = STALKS_TO_LINE[best]!;
    s = best;
  }
  return { line, stalksOut: s };
}

function splitAlphasForLine(cut: number, lineIndex: number): [number, number, number] {
  const base = clampAlpha(cut);
  const golden = 0.6180339887;
  const a1 = clampAlpha(base);
  const a2 = clampAlpha(base * golden + lineIndex * 0.037);
  const a3 = clampAlpha(base * golden * golden + lineIndex * 0.053);
  return [a1, a2, a3];
}

/**
 * Achillée authentique : 49 tiges (1 mise de côté), 6 lignes × 3 coupes internes.
 * `cuts[0..5]` = position normalisée du swipe pour chaque ligne (bas → haut).
 */
export function drawYarrowFromCuts(cuts: number[]): LineValue[] {
  if (cuts.length !== 6) {
    throw new Error("drawYarrowFromCuts requires exactly 6 cut positions");
  }
  const lines: LineValue[] = [];
  const stalksPerLine = 48;
  for (let i = 0; i < 6; i++) {
    const alphas = splitAlphasForLine(cuts[i]!, i);
    const { line } = lineFromThreeChanges(stalksPerLine, alphas);
    lines.push(line);
  }
  return lines;
}

/** Distribution empirique sur N tirages seeded (pour parité vs RNG legacy). */
export function yarrowCutDistributionHistogram(
  trials: number,
  seed: number,
): Record<LineValue, number> {
  const hist: Record<LineValue, number> = { 6: 0, 7: 0, 8: 0, 9: 0 };
  let state = seed >>> 0;
  const rng = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  for (let t = 0; t < trials; t++) {
    const cuts = Array.from({ length: 6 }, () => rng());
    for (const line of drawYarrowFromCuts(cuts)) {
      hist[line]++;
    }
  }
  const total = trials * 6;
  return {
    6: hist[6] / total,
    7: hist[7] / total,
    8: hist[8] / total,
    9: hist[9] / total,
  };
}