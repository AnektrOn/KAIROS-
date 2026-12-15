// @ts-expect-error lunar module
import { Solar } from "lunar-javascript";
import {
  BRANCH_ELEMENT,
  STEM_ELEMENT,
  emptyElementVector,
  normalizeElementVector,
  type ElementVector,
  type WuXingElement,
} from "./elements.js";

export interface NatalBirthInput {
  year: number;
  month: number;
  day: number;
  hour?: number | null;
  minute?: number;
}

export interface FourPillars {
  year: string;
  month: string;
  day: string;
  hour: string | null;
}

export interface NatalSignature {
  pillars: FourPillars;
  dayMasterStem: string;
  dayMasterElement: WuXingElement;
  elementVectorInnate: ElementVector;
  hourUncertain: boolean;
}

function addStemBranchWeights(
  acc: ElementVector,
  pillar: string,
  weight: number,
): void {
  if (!pillar || pillar.length < 2) return;
  const stem = pillar[0]!;
  const branch = pillar[1]!;
  const se = STEM_ELEMENT[stem];
  const be = BRANCH_ELEMENT[branch];
  if (se) acc[se] += weight;
  if (be) acc[be] += weight * 0.6;
}

export function computeNatalSignature(input: NatalBirthInput): NatalSignature {
  const hourUncertain = input.hour == null;
  const h = input.hour ?? 12;
  const m = input.minute ?? 0;
  const solar = Solar.fromYmdHms(
    input.year,
    input.month,
    input.day,
    h,
    m,
    0,
  );
  const lunar = solar.getLunar();
  const eight = lunar.getEightChar();

  const pillars: FourPillars = {
    year: eight.getYear(),
    month: eight.getMonth(),
    day: eight.getDay(),
    hour: hourUncertain ? null : eight.getTime(),
  };

  const dayPillar = pillars.day;
  const dayMasterStem = dayPillar[0] ?? "甲";
  const dayMasterElement =
    STEM_ELEMENT[dayMasterStem] ?? ("Earth" as WuXingElement);

  const acc = emptyElementVector();
  addStemBranchWeights(acc, pillars.year, 1);
  addStemBranchWeights(acc, pillars.month, 1.2);
  addStemBranchWeights(acc, pillars.day, 1.5);
  if (pillars.hour) {
    addStemBranchWeights(acc, pillars.hour, 1);
  }

  return {
    pillars,
    dayMasterStem,
    dayMasterElement,
    elementVectorInnate: normalizeElementVector(acc),
    hourUncertain,
  };
}

export function fourPillarsAtInstant(dt: Date): FourPillars {
  const solar = Solar.fromYmdHms(
    dt.getFullYear(),
    dt.getMonth() + 1,
    dt.getDate(),
    dt.getHours(),
    dt.getMinutes(),
    dt.getSeconds(),
  );
  const eight = solar.getLunar().getEightChar();
  return {
    year: eight.getYear(),
    month: eight.getMonth(),
    day: eight.getDay(),
    hour: eight.getTime(),
  };
}