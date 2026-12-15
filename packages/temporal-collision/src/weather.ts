// @ts-expect-error lunar
import { Solar } from "lunar-javascript";
import type { NatalSignature, FourPillars } from "@kairos/bazi-profile";
import { fourPillarsAtInstant } from "@kairos/bazi-profile";
import { SHENG_NEXT, KE_NEXT } from "@kairos/yijing-core/constants";
export interface ProfileRef {
  weakFloorChronic: 1 | 2 | 3 | 4 | 5 | 6;
  pillarFloor: 1 | 2 | 3 | 4 | 5 | 6;
  deltaPattern: "alignment" | "overcompensation" | "depletion";
  fundamentalHexNumber: number;
}
import { BRANCH_CHONG, branchOf, stemOf } from "./branches.js";

export type StrategicPosture = "action_window" | "consolidation" | "vigilance";

export interface StrategicWeather {
  posture: StrategicPosture;
  scoreAction: number;
  scoreConsolidation: number;
  jieqi: string;
  shichen: number;
  dayPillar: string;
  notes: string[];
}

export interface WeightedReadingFlags {
  hitsWeakFloor: boolean;
  deltaE_alert: boolean;
  mengLocked: boolean;
}

function countChong(natal: FourPillars, instant: FourPillars): number {
  let n = 0;
  const nb = [
    branchOf(natal.year),
    branchOf(natal.month),
    branchOf(natal.day),
    natal.hour ? branchOf(natal.hour) : "",
  ].filter(Boolean);
  const ib = [
    branchOf(instant.day),
    branchOf(instant.hour ?? instant.day),
  ];
  for (const b of ib) {
    for (const x of nb) {
      if (BRANCH_CHONG[b] === x) n++;
    }
  }
  return n;
}

function shengKeScore(dayMasterElement: string, dayStemElement: string): number {
  if (SHENG_NEXT[dayStemElement] === dayMasterElement) return 2;
  if (SHENG_NEXT[dayMasterElement] === dayStemElement) return 1;
  if (KE_NEXT[dayStemElement] === dayMasterElement) return -2;
  if (KE_NEXT[dayMasterElement] === dayStemElement) return -1;
  return 0;
}

function stemElement(stem: string): string {
  const map: Record<string, string> = {
    甲: "Wood",
    乙: "Wood",
    丙: "Fire",
    丁: "Fire",
    戊: "Earth",
    己: "Earth",
    庚: "Metal",
    辛: "Metal",
    壬: "Water",
    癸: "Water",
  };
  return map[stem] ?? "Earth";
}

export function computeStrategicWeather(
  natal: NatalSignature,
  now: Date = new Date(),
  profile?: ProfileRef | null,
): StrategicWeather {
  const instant = fourPillarsAtInstant(now);
  const solar = Solar.fromYmdHms(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
  );
  const lunar = solar.getLunar();
  const jieqi = lunar.getJieQi() || lunar.getPrevJieQi()?.getName() || "";
  const shichen = Math.floor((now.getHours() + 1) / 2) % 12 || 12;

  let scoreAction = 0;
  let scoreConsolid = 0;
  const notes: string[] = [];

  scoreAction += shengKeScore(
    natal.dayMasterElement,
    stemElement(stemOf(instant.day)),
  );
  scoreConsolid += 2;
  const chong = countChong(natal.pillars, instant);
  if (chong > 0) {
    scoreAction -= chong * 2;
    notes.push(`Branches en opposition (${chong}).`);
  }

  if (profile) {
    if (profile.deltaPattern === "overcompensation") {
      scoreConsolid += 2;
      notes.push("Profil en sur-compensation — consolidation recommandée.");
    }
    if (profile.deltaPattern === "depletion") {
      scoreAction -= 1;
      notes.push("Écart inné/acquis : vigilance sur l’énergie.");
    }
  }

  let posture: StrategicPosture = "vigilance";
  if (scoreAction >= 2) posture = "action_window";
  else if (scoreConsolid >= 3 && scoreAction <= 0) posture = "consolidation";

  return {
    posture,
    scoreAction,
    scoreConsolidation: scoreConsolid,
    jieqi,
    shichen,
    dayPillar: instant.day,
    notes,
  };
}

export function weightReading(
  profile: ProfileRef | null | undefined,
  mutatingPositions: number[],
  mengLocked: boolean,
): WeightedReadingFlags {
  const hitsWeakFloor =
    !!profile &&
    mutatingPositions.some((p) => p === profile.weakFloorChronic);
  return {
    hitsWeakFloor,
    deltaE_alert: profile?.deltaPattern === "depletion",
    mengLocked,
  };
}