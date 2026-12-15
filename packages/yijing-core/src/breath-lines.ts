import type { LineValue } from "./types.js";

export interface BreathCycle {
  inhaleMs: number;
  exhaleMs: number;
}

export interface BreathReadingMeta {
  ratios: number[];
  yangScore: number;
  mutantPositions: number[];
}

const SIGMA = 0.18;
const VAR_THRESHOLD = 0.08;

function baseLinesFromFundamentalHex(hexNumber: number | null): LineValue[] {
  if (hexNumber === null || hexNumber <= 0) {
    return [8, 8, 8, 8, 8, 8];
  }
  return [8, 8, 8, 8, 8, 8];
}

/**
 * Trois cycles inspiration/expiration → lignes 6–9 (déterministe).
 */
export function drawLinesFromBreath(
  cycles: BreathCycle[],
  fundamentalHexNumber: number | null = null,
): { lines: LineValue[]; meta: BreathReadingMeta } {
  if (cycles.length !== 3) {
    throw new Error("Breath sensor requires exactly 3 cycles");
  }
  const ratios = cycles.map((c) => c.exhaleMs / Math.max(c.inhaleMs, 200));
  const median =
    [...ratios].sort((a, b) => a - b)[1] ?? ratios[0]!;
  const yangScore = ratios.reduce((a, b) => a + b, 0) / ratios.length;

  const lines = [...baseLinesFromFundamentalHex(fundamentalHexNumber)];
  const mutantPositions: number[] = [];

  ratios.forEach((ratio, k) => {
    const diff = ratio - median;
    if (Math.abs(diff) > SIGMA) {
      const pos = diff > 0 ? 2 * k + 1 : 2 * k + 2;
      const idx = pos - 1;
      const yin = lines[idx] === 8 || lines[idx] === 6;
      lines[idx] = yin ? 6 : 9;
      mutantPositions.push(pos);
    }
  });

  const meanDt =
    cycles.reduce((s, c) => s + c.inhaleMs + c.exhaleMs, 0) / cycles.length;
  const variance =
    cycles.reduce((s, c) => {
      const dt = c.inhaleMs + c.exhaleMs;
      return s + (dt - meanDt) ** 2;
    }, 0) / cycles.length;
  if (variance > VAR_THRESHOLD * meanDt * meanDt && mutantPositions.length < 2) {
    const rank = ratios.indexOf(Math.max(...ratios));
    const pos = 6 - rank;
    if (!mutantPositions.includes(pos)) {
      const yin = lines[pos - 1] === 8 || lines[pos - 1] === 6;
      lines[pos - 1] = yin ? 6 : 9;
      mutantPositions.push(pos);
    }
  }

  return {
    lines: lines as LineValue[],
    meta: { ratios, yangScore, mutantPositions },
  };
}