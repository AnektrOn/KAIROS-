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

export function elementSeasonState(monthElement: string, tiElem: string) {
  let code: "Wang" | "Xiang" | "Xiu" | "Qiu" | "Si";
  let state: string;
  if (monthElement === tiElem) {
    code = "Wang";
    state = "Wang (Prospère)";
  } else if (SHENG_NEXT[monthElement] === tiElem) {
    code = "Xiang";
    state = "Xiang (Soutenu)";
  } else if (SHENG_NEXT[tiElem] === monthElement) {
    code = "Xiu";
    state = "Xiu (Repos)";
  } else if (KE_NEXT[tiElem] === monthElement) {
    code = "Qiu";
    state = "Qiu (Prisonnier)";
  } else {
    code = "Si";
    state = "Si (Éteint)";
  }
  const seasonLabelMap: Record<string, string> = {
    Wood: "Saison Bois",
    Fire: "Saison Feu",
    Earth: "Inter-saison Terre",
    Metal: "Saison Métal",
    Water: "Saison Eau",
  };
  return {
    code,
    strong: code === "Wang" || code === "Xiang",
    season: seasonLabelMap[monthElement] ?? monthElement,
    ti_element: tiElem,
    state,
  };
}

export function seasonalStrengthFromElement(seasonElement: string, tiElem: string) {
  const res = elementSeasonState(seasonElement, tiElem);
  return {
    season: res.season,
    ti_element: res.ti_element,
    state: res.state,
  };
}

function trigramFromBits(bits: number[]) {
  return TRIGRAMS[bits.join(",")][0];
}

function relationTone(code: string): "support" | "control" | "drain" {
  if (code === "BiHe" || code === "YongShengTi") return "support";
  if (code === "TiKeYong") return "control";
  return "drain";
}

function phaseEffective(code: string, canControl: boolean): boolean {
  const tone = relationTone(code);
  return tone === "support" || (tone === "control" && canControl);
}

const ELEMENT_FR: Record<string, string> = {
  Wood: "Bois",
  Fire: "Feu",
  Earth: "Terre",
  Metal: "Métal",
  Water: "Eau",
};

export interface TimelinePhaseSlot {
  role: "present" | "inter_ti" | "inter_yong" | "outcome";
  trigram: string;
  element: string;
  relationCode: string;
  relationFr: string;
  tone: "support" | "control" | "drain";
  effectiveOk: boolean;
}

export interface MeihuaTimeline {
  canonicalMeihua: boolean;
  tiElement: string;
  seasonElement: string;
  tiSeasonCode: "Wang" | "Xiang" | "Xiu" | "Qiu" | "Si";
  tiSeasonLabel: string;
  tiStrong: boolean;
  trend: string;
  supportCount: number;
  drainCount: number;
  controlCount: number;
  endEffectiveOk: boolean;
  slots: TimelinePhaseSlot[];
  counterEvidenceFr: string[];
}

/**
 * Trajectoire Meihua en 3 temps ("Présent -> Nucléaire -> Dérivé")
 * adaptée de Brhiza/mingyu (chartTimeline + phaseEffective + counterEvidence).
 */
export function computeMeihuaTimeline(
  primBits: number[],
  nucBits: number[],
  transBits: number[] | null,
  mutating: number[],
  seasonElement: string,
): MeihuaTimeline {
  const lowerName = trigramFromBits(primBits.slice(0, 3));
  const upperName = trigramFromBits(primBits.slice(3, 6));
  const canonicalMeihua = mutating.length === 1;
  const tiIsUpper = canonicalMeihua && mutating[0]! <= 3;

  const tiName = tiIsUpper ? upperName : lowerName;
  const yongName = tiIsUpper ? lowerName : upperName;
  const tiElem = TRIGRAM_ELEMENT[tiName as keyof typeof TRIGRAM_ELEMENT];
  const yongElem = TRIGRAM_ELEMENT[yongName as keyof typeof TRIGRAM_ELEMENT];

  const interLowerName = trigramFromBits(nucBits.slice(0, 3));
  const interUpperName = trigramFromBits(nucBits.slice(3, 6));
  const interTiName = tiIsUpper ? interUpperName : interLowerName;
  const interYongName = tiIsUpper ? interLowerName : interUpperName;
  const interTiElem = TRIGRAM_ELEMENT[interTiName as keyof typeof TRIGRAM_ELEMENT];
  const interYongElem = TRIGRAM_ELEMENT[interYongName as keyof typeof TRIGRAM_ELEMENT];

  const outYongBits = transBits
    ? tiIsUpper
      ? transBits.slice(0, 3)
      : transBits.slice(3, 6)
    : tiIsUpper
      ? primBits.slice(0, 3)
      : primBits.slice(3, 6);
  const outYongName = trigramFromBits(outYongBits);
  const outYongElem = TRIGRAM_ELEMENT[outYongName as keyof typeof TRIGRAM_ELEMENT];

  const seasonEval = elementSeasonState(seasonElement, tiElem);
  const tiStrong = seasonEval.strong;

  const rStart = wuXingRelation(tiElem, yongElem);
  const rInterTi = wuXingRelation(tiElem, interTiElem);
  const rInterYong = wuXingRelation(tiElem, interYongElem);
  const rEnd = wuXingRelation(tiElem, outYongElem);

  const rawSlots = [
    { role: "present" as const, trigram: yongName, element: yongElem, rel: rStart },
    { role: "inter_ti" as const, trigram: interTiName, element: interTiElem, rel: rInterTi },
    { role: "inter_yong" as const, trigram: interYongName, element: interYongElem, rel: rInterYong },
    { role: "outcome" as const, trigram: outYongName, element: outYongElem, rel: rEnd },
  ];

  const supportCount = rawSlots.filter((s) => relationTone(s.rel.code) === "support").length;
  const drainCount = rawSlots.filter((s) => relationTone(s.rel.code) === "drain").length;
  const controlCount = rawSlots.length - supportCount - drainCount;

  const startOk = phaseEffective(rStart.code, tiStrong);
  const midStrained =
    !phaseEffective(rInterTi.code, tiStrong) ||
    !phaseEffective(rInterYong.code, tiStrong);
  const endEffectiveOk = phaseEffective(rEnd.code, tiStrong && supportCount >= drainCount);

  const slots: TimelinePhaseSlot[] = rawSlots.map((s) => ({
    role: s.role,
    trigram: s.trigram,
    element: s.element,
    relationCode: s.rel.code,
    relationFr: UI_RELATION_LABELS[s.rel.code] ?? s.rel.label,
    tone: relationTone(s.rel.code),
    effectiveOk: s.role === "outcome" ? endEffectiveOk : phaseEffective(s.rel.code, tiStrong),
  }));

  const endTone = relationTone(rEnd.code);
  const trend =
    startOk && !midStrained && endEffectiveOk
      ? "Fluide sur toute la ligne"
      : endTone === "control" && !endEffectiveOk
        ? startOk
          ? "Départ porteur puis usure"
          : "Départ freiné et coût élevé"
        : startOk && !endEffectiveOk
          ? "Ouverture favorable puis résistance"
          : !startOk && endEffectiveOk
            ? "Blocage initial puis dénouement"
            : !startOk && midStrained
              ? "Sous contrainte continue"
              : "Tiraillement fluctuant";

  const counterEvidenceFr: string[] = [];
  const tiFr = ELEMENT_FR[tiElem] ?? tiElem;
  const seasonFr = ELEMENT_FR[seasonElement] ?? seasonElement;
  if (!tiStrong) {
    counterEvidenceFr.push(
      `Ta base (${tiFr}) est en retrait dans le cycle du mois (${seasonFr} · ${seasonEval.code}) : évite le passage en force.`,
    );
  }
  if (rStart.code === "YongKeTi") {
    counterEvidenceFr.push(
      tiStrong
        ? "Pression extérieure au départ, mais ta base saisonnière reste assez solide pour absorber le choc."
        : "Pression extérieure sur une base en retrait : temporise avant d'engager des ressources.",
    );
  } else if (rStart.code === "TiShengYong") {
    counterEvidenceFr.push(
      "Tu dépenses plus d'énergie que le contexte n'en rend au départ : cadre ton effort.",
    );
  }
  if (relationTone(rInterTi.code) === "drain" || relationTone(rInterYong.code) === "drain") {
    counterEvidenceFr.push(
      "Le moteur caché (nucléaire) consomme de l'énergie en milieu de parcours : prévois une étape de consolidation.",
    );
  }
  if (transBits && rEnd.code === "YongKeTi") {
    counterEvidenceFr.push(
      "Après bascule, l'issue reste exigeante pour ta base : sécurise tes appuis avant de trancher.",
    );
  } else if (transBits && rEnd.code === "TiKeYong" && !endEffectiveOk) {
    counterEvidenceFr.push(
      "Tu gardes la main à l'issue mais au prix d'une forte dépense d'énergie.",
    );
  }

  return {
    canonicalMeihua,
    tiElement: tiElem,
    seasonElement,
    tiSeasonCode: seasonEval.code,
    tiSeasonLabel: seasonEval.state,
    tiStrong,
    trend,
    supportCount,
    drainCount,
    controlCount,
    endEffectiveOk,
    slots,
    counterEvidenceFr,
  };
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