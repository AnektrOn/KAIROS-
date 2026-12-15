import { FLOOR_LABELS } from "./constants.js";
import type { LineAlgebraRow } from "./types.js";

export function analyzeLines(
  bits: number[],
  mutatingPositions: number[],
): LineAlgebraRow[] {
  const yingPartner: Record<number, number> = {
    1: 4,
    2: 5,
    3: 6,
    4: 1,
    5: 2,
    6: 3,
  };
  const out: LineAlgebraRow[] = [];
  for (let i = 0; i < 6; i++) {
    const pos = i + 1;
    const b = bits[i];
    const isYang = b === 1;
    const correctPos =
      (isYang && pos % 2 === 1) || (!isYang && pos % 2 === 0);
    const central = pos === 2 || pos === 5;
    const partnerB = bits[yingPartner[pos] - 1];
    const resonant = b !== partnerB;
    out.push({
      position: pos,
      polarity: isYang ? "Yang" : "Yin",
      mutating: mutatingPositions.includes(pos),
      correct_position: correctPos,
      central,
      resonant_with: resonant ? yingPartner[pos] : null,
      floor_label: FLOOR_LABELS[pos],
    });
  }
  return out;
}