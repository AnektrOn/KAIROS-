import type { LineValue } from "./types.js";

/** position ∈ [-1, 1] : gauche Yin, droite Yang ; extrêmes = mutant */
export function sliderPositionToLine(
  position: number,
  mutantThreshold = 0.62,
): LineValue {
  const p = Math.max(-1, Math.min(1, position));
  const isYang = p >= 0;
  const isMutant = Math.abs(p) >= mutantThreshold;
  if (isYang) return isMutant ? 9 : 7;
  return isMutant ? 6 : 8;
}

/** Pad 2D : x ∈ [-1,1] Yin↔Yang, y ∈ [-1,1] stable↔mutant */
export function padXYToLine(x: number, y: number): LineValue {
  const isYang = x >= 0;
  const isMutant = Math.abs(y) >= 0.55;
  if (isYang) return isMutant ? 9 : 7;
  return isMutant ? 6 : 8;
}

export function positionsToLines(positions: number[]): LineValue[] {
  if (positions.length !== 6) {
    throw new Error("Expected 6 slider positions");
  }
  return positions.map((p) => sliderPositionToLine(p));
}