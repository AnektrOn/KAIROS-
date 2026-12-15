import { KING_WEN_MATRIX, TRIGRAM_ELEMENT } from "@kairos/yijing-core/constants";
import type { TrigramName } from "@kairos/yijing-core/constants";
import type { ElementVector, NatalSignature } from "@kairos/bazi-profile";
import { normalizeElementVector } from "@kairos/bazi-profile";
import { TRIGRAM_KEYS, type TrigramKey } from "./trigram-keys.js";
import { QUESTIONS_FR, type QuizQuestion } from "./questions.fr.js";

export type DeltaEPattern = "alignment" | "overcompensation" | "depletion";

export interface FundamentalProfile {
  version: 1;
  answers: Record<string, string>;
  trigramDominantInternal: TrigramKey;
  trigramDominantExternal: TrigramKey;
  fundamentalHexNumber: number;
  nuclearHexNumber: number;
  floorScores: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  weakFloorChronic: 1 | 2 | 3 | 4 | 5 | 6;
  pillarFloor: 1 | 2 | 3 | 4 | 5 | 6;
  elementAcquired: ElementVector;
  deltaE: ElementVector;
  deltaPattern: DeltaEPattern;
}

function emptyTrigramScores(): Record<TrigramKey, number> {
  return {
    Qian: 0,
    Dui: 0,
    Li: 0,
    Zhen: 0,
    Xun: 0,
    Kan: 0,
    Gen: 0,
    Kun: 0,
  };
}

function addWeights(
  target: Record<TrigramKey, number>,
  partial?: Partial<Record<TrigramKey, number>>,
): void {
  if (!partial) return;
  for (const k of TRIGRAM_KEYS) {
    target[k] += partial[k] ?? 0;
  }
}

function argmaxTrigram(scores: Record<TrigramKey, number>): TrigramKey {
  let best: TrigramKey = "Kun";
  let v = -Infinity;
  for (const k of TRIGRAM_KEYS) {
    if (scores[k] > v) {
      v = scores[k];
      best = k;
    }
  }
  return best;
}

function hexFromTrigrams(lower: TrigramKey, upper: TrigramKey): number {
  return KING_WEN_MATRIX[`${lower},${upper}`] ?? 2;
}

function nuclearNumber(primaryBits: number[]): number {
  const nuc = [...primaryBits.slice(1, 4), ...primaryBits.slice(2, 5)];
  const lower = nuc.slice(0, 3);
  const upper = nuc.slice(3, 6);
  const lowerName = bitsToName(lower);
  const upperName = bitsToName(upper);
  return KING_WEN_MATRIX[`${lowerName},${upperName}`] ?? 2;
}

const NAME_BITS: Record<TrigramKey, number[]> = {
  Qian: [1, 1, 1],
  Dui: [1, 1, 0],
  Li: [1, 0, 1],
  Zhen: [1, 0, 0],
  Xun: [0, 1, 1],
  Kan: [0, 1, 0],
  Gen: [0, 0, 1],
  Kun: [0, 0, 0],
};

function bitsToName(bits: number[]): TrigramName {
  for (const k of TRIGRAM_KEYS) {
    if (NAME_BITS[k].join(",") === bits.join(",")) return k;
  }
  return "Kun";
}

function acquiredFromTrigrams(
  triInt: TrigramKey,
  triExt: TrigramKey,
  elementBonus: ElementVector,
): ElementVector {
  const acc = { ...elementBonus };
  const add = (t: TrigramKey, w: number) => {
    const e = TRIGRAM_ELEMENT[t] as keyof typeof acc;
    acc[e] += w;
  };
  add(triInt, 1.2);
  add(triExt, 1);
  return normalizeElementVector(acc);
}

function classifyDelta(
  delta: ElementVector,
  weakFloor: number,
): DeltaEPattern {
  const l1 =
    Math.abs(delta.Wood) +
    Math.abs(delta.Fire) +
    Math.abs(delta.Earth) +
    Math.abs(delta.Metal) +
    Math.abs(delta.Water);
  if (l1 < 0.15) return "alignment";
  const entries = (["Wood", "Fire", "Earth", "Metal", "Water"] as const).map(
    (k) => [k, delta[k]] as const,
  );
  const maxPos = entries.reduce((a, b) => (b[1] > a[1] ? b : a));
  const maxNeg = entries.reduce((a, b) => (b[1] < a[1] ? b : a));
  if (maxPos[1] > 0.35) return "overcompensation";
  if (maxNeg[1] < -0.35 && weakFloor <= 3) return "depletion";
  return "alignment";
}

export function getQuestions(locale: "fr" | "en" = "fr"): QuizQuestion[] {
  return locale === "fr" ? QUESTIONS_FR : QUESTIONS_FR;
}

export function scoreQuiz(
  answers: Record<string, string>,
  natal: NatalSignature,
): FundamentalProfile {
  const triInt = emptyTrigramScores();
  const triExt = emptyTrigramScores();
  const floors: Record<1 | 2 | 3 | 4 | 5 | 6, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
  };
  const elementBonus = {
    Wood: 0,
    Fire: 0,
    Earth: 0,
    Metal: 0,
    Water: 0,
  };

  for (const question of QUESTIONS_FR) {
    const choiceId = answers[question.id];
    const choice = question.choices.find((c) => c.id === choiceId);
    if (!choice) continue;
    addWeights(triInt, choice.weights.triInt);
    addWeights(triExt, choice.weights.triExt);
    if (choice.weights.floors) {
      for (const k of [1, 2, 3, 4, 5, 6] as const) {
        floors[k] += choice.weights.floors[k] ?? 0;
      }
    }
    if (choice.weights.elements) {
      for (const el of ["Wood", "Fire", "Earth", "Metal", "Water"] as const) {
        elementBonus[el] += choice.weights.elements[el] ?? 0;
      }
    }
  }

  const domInt = argmaxTrigram(triInt);
  const domExt = argmaxTrigram(triExt);
  const fundamentalHexNumber = hexFromTrigrams(domInt, domExt);
  const bits = [...NAME_BITS[domInt], ...NAME_BITS[domExt]];
  const nuclearHexNumber = nuclearNumber(bits);

  let weakFloor: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  let pillar: 1 | 2 | 3 | 4 | 5 | 6 = 1;
  let minF = Infinity;
  let maxF = -Infinity;
  for (const k of [1, 2, 3, 4, 5, 6] as const) {
    if (floors[k] < minF) {
      minF = floors[k];
      weakFloor = k;
    }
    if (floors[k] > maxF) {
      maxF = floors[k];
      pillar = k;
    }
  }

  const elementAcquired = acquiredFromTrigrams(domInt, domExt, elementBonus);
  const deltaE = {
    Wood: elementAcquired.Wood - natal.elementVectorInnate.Wood,
    Fire: elementAcquired.Fire - natal.elementVectorInnate.Fire,
    Earth: elementAcquired.Earth - natal.elementVectorInnate.Earth,
    Metal: elementAcquired.Metal - natal.elementVectorInnate.Metal,
    Water: elementAcquired.Water - natal.elementVectorInnate.Water,
  };

  return {
    version: 1,
    answers,
    trigramDominantInternal: domInt,
    trigramDominantExternal: domExt,
    fundamentalHexNumber,
    nuclearHexNumber,
    floorScores: floors,
    weakFloorChronic: weakFloor,
    pillarFloor: pillar,
    elementAcquired,
    deltaE,
    deltaPattern: classifyDelta(deltaE, weakFloor),
  };
}