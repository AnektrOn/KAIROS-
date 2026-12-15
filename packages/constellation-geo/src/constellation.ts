import { KING_WEN_MATRIX, TRIGRAMS } from "@kairos/yijing-core/constants";
import type { LineValue } from "@kairos/yijing-core/browser";
import {
  bitsForSector,
  rotateBitsLower,
  sectorFromAngle,
} from "./houtian.js";

export interface PawnPolar {
  r: number;
  theta: number;
  weight: number;
}

export interface ConstellationInput {
  moi: PawnPolar;
  enjeu: PawnPolar;
  tension: PawnPolar;
}

export interface ConstellationResult {
  lines: LineValue[];
  lowerBits: number[];
  upperBits: number[];
  mutatingPositions: number[];
  hexNumber: number;
  meta: Record<string, unknown>;
}

const TAU = 0.22;
const EPS = 0.08;

function polarToXY(p: PawnPolar): { x: number; y: number } {
  return { x: p.r * Math.cos(p.theta), y: p.r * Math.sin(p.theta) };
}

function trigramName(bits: number[]): string {
  const t = TRIGRAMS[bits.join(",") as keyof typeof TRIGRAMS];
  return t?.[0] ?? "Kun";
}

function bitsToLines(lower: number[], upper: number[]): LineValue[] {
  const bits = [...lower, ...upper];
  return bits.map((b) => (b === 1 ? 7 : 8)) as LineValue[];
}

export function computeConstellation(input: ConstellationInput): ConstellationResult {
  const m = polarToXY(input.moi);
  const e = polarToXY(input.enjeu);
  const t = polarToXY(input.tension);

  let lowerBits = bitsForSector(sectorFromAngle(input.moi.theta));
  if (input.moi.r < 0.15) {
    lowerBits = [0, 0, 0];
  }

  let upperBits: number[];
  const vx = e.x - m.x;
  const vy = e.y - m.y;
  const vmag = Math.hypot(vx, vy);
  if (vmag < EPS) {
    upperBits = rotateBitsLower(lowerBits, 3);
  } else {
    upperBits = bitsForSector(sectorFromAngle(Math.atan2(vy, vx)));
  }

  const centroid = { x: (m.x + e.x) / 2, y: (m.y + e.y) / 2 };
  const lamM = ((e.y - 0) * (t.x - 0) - (t.y - 0) * (e.x - 0)) /
    ((e.y - m.y) * (t.x - m.x) - (t.y - m.y) * (e.x - m.x) || 1);
  const lamE = ((t.y - m.y) * (0 - m.x) - (t.x - m.x) * (0 - m.y)) /
    ((e.y - m.y) * (t.x - m.x) - (t.y - m.y) * (e.x - m.x) || 1);
  const lamG = 1 - lamM - lamE;

  const phiT = Math.atan2(t.y - centroid.y, t.x - centroid.x);
  const tensionMag = Math.hypot(t.x - centroid.x, t.y - centroid.y);

  const scores: number[] = [];
  for (let k = 1; k <= 6; k++) {
    const fk = Math.max(0, Math.sin((k * Math.PI) / 6 - phiT));
    scores.push(input.tension.weight * (fk + 0.3 * Math.max(0, lamG) * k / 6));
  }
  let p = 1;
  let best = scores[0]!;
  for (let k = 2; k <= 6; k++) {
    if (scores[k - 1]! > best) {
      best = scores[k - 1]!;
      p = k;
    }
  }

  const lines = bitsToLines(lowerBits, upperBits);
  const mutatingPositions: number[] = [];
  const ratio =
    best / (scores[p === 1 ? 1 : p - 2]! || best || 1);
  const mutant =
    input.tension.weight * tensionMag > TAU || ratio > 1.35;
  if (mutant) {
    const idx = p - 1;
    lines[idx] = lines[idx] === 7 || lines[idx] === 9 ? 9 : 6;
    mutatingPositions.push(p);
  }

  const lowerName = trigramName(lowerBits);
  const upperName = trigramName(upperBits);
  const hexNumber = KING_WEN_MATRIX[`${lowerName},${upperName}`] ?? 2;

  return {
    lines,
    lowerBits,
    upperBits,
    mutatingPositions,
    hexNumber,
    meta: {
      lamM,
      lamE,
      lamG,
      tensionMag,
      phiT,
      scores,
    },
  };
}