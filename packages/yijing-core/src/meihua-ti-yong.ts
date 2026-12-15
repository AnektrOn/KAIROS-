import { KE_NEXT, SHENG_NEXT, TRIGRAM_ELEMENT, TRIGRAMS } from "./constants.js";
import type { WuXingRelation } from "./types.js";

export function wuXingRelation(tiElem: string, yongElem: string): WuXingRelation {
  if (tiElem === yongElem) {
    return {
      code: "BiHe",
      label: "Harmonie (Même Élément)",
      valence: "Favorable",
    };
  }
  if (SHENG_NEXT[yongElem] === tiElem) {
    return {
      code: "YongShengTi",
      label: "Soutien Naturel (Usage nourrit Corps)",
      valence: "Très Favorable",
    };
  }
  if (KE_NEXT[tiElem] === yongElem) {
    return {
      code: "TiKeYong",
      label: "Maîtrise Active (Corps contrôle Usage)",
      valence: "Favorable",
    };
  }
  if (SHENG_NEXT[tiElem] === yongElem) {
    return {
      code: "TiShengYong",
      label: "Dépense d'Énergie (Corps nourrit Usage)",
      valence: "Vigilance",
    };
  }
  return {
    code: "YongKeTi",
    label: "Pression Extérieure (Usage contrôle Corps)",
    valence: "Défavorable / Test",
  };
}

export const UI_RELATION_LABELS: Record<string, string> = {
  BiHe: "Harmonie",
  YongShengTi: "Soutien naturel",
  TiKeYong: "Maîtrise active",
  TiShengYong: "Fuite d'énergie",
  YongKeTi: "Pression extérieure",
};

export function seasonalStrength(tiElem: string, month: number) {
  let season: string;
  let table: Record<string, string>;
  if (month >= 2 && month <= 4) {
    season = "Printemps";
    table = {
      Wood: "Wang (Prospère)",
      Fire: "Xiang (Soutenu)",
      Water: "Xiu (Repos)",
      Metal: "Qiu (Prisonnier)",
      Earth: "Si (Éteint)",
    };
  } else if (month >= 5 && month <= 7) {
    season = "Été";
    table = {
      Fire: "Wang (Prospère)",
      Earth: "Xiang (Soutenu)",
      Wood: "Xiu (Repos)",
      Water: "Qiu (Prisonnier)",
      Metal: "Si (Éteint)",
    };
  } else if (month >= 8 && month <= 10) {
    season = "Automne";
    table = {
      Metal: "Wang (Prospère)",
      Water: "Xiang (Soutenu)",
      Earth: "Xiu (Repos)",
      Fire: "Qiu (Prisonnier)",
      Wood: "Si (Éteint)",
    };
  } else {
    season = "Hiver";
    table = {
      Water: "Wang (Prospère)",
      Wood: "Xiang (Soutenu)",
      Metal: "Xiu (Repos)",
      Earth: "Qiu (Prisonnier)",
      Fire: "Si (Éteint)",
    };
  }
  return { season, ti_element: tiElem, state: table[tiElem] };
}

export function seasonalStrengthFromElement(seasonElement: string, tiElem: string) {
  const monthMap: Record<string, number> = {
    Wood: 3,
    Fire: 6,
    Earth: 7,
    Metal: 9,
    Water: 12,
  };
  return seasonalStrength(tiElem, monthMap[seasonElement] ?? 12);
}

function trigramFromBits(bits: number[]) {
  return TRIGRAMS[bits.join(",")][0];
}

export function computeTiYong(
  primBits: number[],
  transBits: number[] | null,
  mutating: number[],
  month: number,
) {
  if (mutating.length !== 1) return null;
  const mPos = mutating[0];
  const lowerName = trigramFromBits(primBits.slice(0, 3));
  const upperName = trigramFromBits(primBits.slice(3, 6));
  let tiName: string;
  let yongName: string;
  let tiPos: "upper" | "lower";
  if (mPos <= 3) {
    tiName = upperName;
    yongName = lowerName;
    tiPos = "upper";
  } else {
    tiName = lowerName;
    yongName = upperName;
    tiPos = "lower";
  }
  const tiElem = TRIGRAM_ELEMENT[tiName as keyof typeof TRIGRAM_ELEMENT];
  const yongElem = TRIGRAM_ELEMENT[yongName as keyof typeof TRIGRAM_ELEMENT];
  const relNow = wuXingRelation(tiElem, yongElem);

  let relOutcome: Record<string, unknown> | null = null;
  if (transBits) {
    const slice = tiPos === "upper" ? transBits.slice(0, 3) : transBits.slice(3, 6);
    const tYongName = trigramFromBits(slice);
    const tYongElem = TRIGRAM_ELEMENT[tYongName as keyof typeof TRIGRAM_ELEMENT];
    relOutcome = {
      transformed_yong_trigram: tYongName,
      transformed_yong_element: tYongElem,
      ...wuXingRelation(tiElem, tYongElem),
    };
  }

  return {
    ti_trigram: tiName,
    ti_element: tiElem,
    ti_position: tiPos,
    yong_trigram: yongName,
    yong_element: yongElem,
    present_relation: relNow,
    outcome_relation: relOutcome,
    seasonal_strength: seasonalStrength(tiElem, month),
    ui_present: UI_RELATION_LABELS[relNow.code] ?? relNow.label,
  };
}