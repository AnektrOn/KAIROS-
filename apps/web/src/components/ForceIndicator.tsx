"use client";

import type { EngineReading } from "@kairos/yijing-core/browser";
import { UI_RELATION_LABELS } from "@kairos/yijing-ui-labels";

const ELEMENT_FR: Record<string, string> = {
  Wood: "Bois",
  Fire: "Feu",
  Earth: "Terre",
  Metal: "Métal",
  Water: "Eau",
};

const SEASON_FR: Record<string, string> = {
  Spring: "printemps",
  Summer: "été",
  Autumn: "automne",
  Winter: "hiver",
};

const STATE_FR: Record<string, string> = {
  Wang: "force à son apogée",
  Xiang: "bien nourrie",
  Xiu: "au repos",
  Qiu: "en retrait (prisonnière)",
  Si: "affaiblie",
};

export function ForceIndicator({ reading }: { reading: EngineReading }) {
  const ty = reading.ti_yong_meihua as {
    present_relation?: { code: string; label: string };
    outcome_relation?: { code: string };
    seasonal_strength?: { season: string; state: string };
    ti_element?: string;
    yong_element?: string;
  } | null;

  if (!ty) {
    return (
      <p className="text-sm text-kairos-muted">
        Rapport corps / situation (Meihua) : disponible quand un seul étage change ou en
        mode instantané.
      </p>
    );
  }

  const label =
    UI_RELATION_LABELS[ty.present_relation?.code ?? ""] ??
    ty.present_relation?.label ??
    "—";
  const ti = ELEMENT_FR[ty.ti_element ?? ""] ?? ty.ti_element;
  const yong = ELEMENT_FR[ty.yong_element ?? ""] ?? ty.yong_element;
  const season = SEASON_FR[ty.seasonal_strength?.season ?? ""] ?? ty.seasonal_strength?.season;
  const state = STATE_FR[ty.seasonal_strength?.state ?? ""] ?? ty.seasonal_strength?.state;

  return (
    <div className="space-y-2 text-sm">
      <p className="text-lg text-kairos-text">{label}</p>
      <p className="text-kairos-text/90">
        Tu ({ti}) dans la situation ({yong})
        {season && state ? ` — ${season}, énergie ${state}.` : "."}
      </p>
      {ty.outcome_relation && (
        <p className="text-kairos-muted">
          Après bascule :{" "}
          {UI_RELATION_LABELS[ty.outcome_relation.code] ?? ty.outcome_relation.code}
        </p>
      )}
    </div>
  );
}