"use client";

import type { EngineReading, MeihuaTimeline } from "@kairos/yijing-core/browser";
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
  Printemps: "printemps",
  Été: "été",
  Automne: "automne",
  Hiver: "hiver",
  "Saison Bois": "saison Bois",
  "Saison Feu": "saison Feu",
  "Inter-saison Terre": "inter-saison Terre",
  "Saison Métal": "saison Métal",
  "Saison Eau": "saison Eau",
};

const SLOT_LABELS: Record<string, string> = {
  present: "Départ",
  inter_ti: "Noyau interne",
  inter_yong: "Noyau externe",
  outcome: "Issue",
};

function normalizeStateFr(raw?: string): string | undefined {
  if (!raw) return undefined;
  if (raw.startsWith("Wang")) return "force à son apogée";
  if (raw.startsWith("Xiang")) return "bien nourrie";
  if (raw.startsWith("Xiu")) return "au repos";
  if (raw.startsWith("Qiu")) return "en retrait";
  if (raw.startsWith("Si")) return "affaiblie";
  return raw;
}

export function ForceIndicator({ reading }: { reading: EngineReading }) {
  const ty = reading.ti_yong_meihua as {
    present_relation?: { code: string; label: string };
    outcome_relation?: { code: string };
    seasonal_strength?: { season: string; state: string };
    ti_element?: string;
    yong_element?: string;
  } | null;
  const timeline = (reading.meihua_timeline ?? null) as MeihuaTimeline | null;

  if (!ty && !timeline) {
    return (
      <p className="text-sm text-kairos-muted">
        Rapport corps / situation (Meihua) : disponible quand un seul étage change ou en
        mode instantané.
      </p>
    );
  }

  const label = ty
    ? (UI_RELATION_LABELS[ty.present_relation?.code ?? ""] ??
      ty.present_relation?.label ??
      "—")
    : timeline?.trend ?? "—";
  const ti = ELEMENT_FR[ty?.ti_element ?? timeline?.tiElement ?? ""] ?? ty?.ti_element ?? timeline?.tiElement;
  const yong = ELEMENT_FR[ty?.yong_element ?? ""] ?? ty?.yong_element;
  const season = SEASON_FR[ty?.seasonal_strength?.season ?? ""] ?? ty?.seasonal_strength?.season?.toLowerCase();
  const state = normalizeStateFr(ty?.seasonal_strength?.state ?? timeline?.tiSeasonLabel);

  return (
    <div className="space-y-3 text-sm">
      <p className="text-base font-medium text-kairos-text">{label}</p>
      <p className="text-kairos-text/90">
        {yong
          ? `Toi (${ti}) face à la situation (${yong})`
          : `Ta base (${ti})`}
        {season && state ? ` — ${season}, énergie ${state}.` : state ? ` — énergie ${state}.` : "."}
      </p>

      {ty?.outcome_relation && (
        <p className="text-kairos-muted">
          Après bascule :{" "}
          {UI_RELATION_LABELS[ty.outcome_relation.code] ?? ty.outcome_relation.code}
        </p>
      )}

      {timeline && (
        <div className="space-y-2 border-t border-kairos-glass pt-2 text-xs">
          <p className="font-medium text-kairos-yang">
            Évolution 3 temps : {timeline.trend}
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {timeline.slots.map((s) => (
              <div
                key={s.role}
                className="rounded border border-kairos-glass bg-kairos-bg/40 px-2.5 py-1.5"
              >
                <span className="text-kairos-muted">{SLOT_LABELS[s.role] ?? s.role} : </span>
                <span className={s.effectiveOk ? "text-kairos-yang" : "text-kairos-mutant"}>
                  {s.relationFr}
                </span>
              </div>
            ))}
          </div>
          {timeline.counterEvidenceFr.length > 0 && (
            <ul className="space-y-1 text-kairos-mutant">
              {timeline.counterEvidenceFr.map((c) => (
                <li key={c}>· {c}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}