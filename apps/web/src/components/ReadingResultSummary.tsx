"use client";

import type { DiagnosticBundleDto } from "@kairos/yijing-contracts";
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
  Spring: "Printemps",
  Summer: "Été",
  Autumn: "Automne",
  Winter: "Hiver",
};

const STATE_FR: Record<string, string> = {
  Wang: "à son apogée",
  Xiang: "nourri",
  Xiu: "au repos",
  Qiu: "en retrait",
  Si: "affaibli",
};

function weatherFromBlocks(bundle: DiagnosticBundleDto): string | null {
  const w = bundle.blocks.find((b) => b.id === "strategic_weather");
  return w?.body ?? null;
}

function forceOneLiner(reading: EngineReading): string | null {
  const ty = reading.ti_yong_meihua as {
    present_relation?: { code: string };
    ti_element?: string;
    yong_element?: string;
    seasonal_strength?: { season: string; state: string };
  } | null;
  if (!ty?.present_relation) return null;
  const rel =
    UI_RELATION_LABELS[ty.present_relation.code] ?? ty.present_relation.code;
  const ti = ELEMENT_FR[ty.ti_element ?? ""] ?? ty.ti_element;
  const yong = ELEMENT_FR[ty.yong_element ?? ""] ?? ty.yong_element;
  const season = SEASON_FR[ty.seasonal_strength?.season ?? ""] ?? ty.seasonal_strength?.season;
  const state = STATE_FR[ty.seasonal_strength?.state ?? ""] ?? ty.seasonal_strength?.state;
  const seasonBit =
    season && state ? ` · saison ${season.toLowerCase()} (${state})` : "";
  return `${rel} — toi (${ti}) face à la situation (${yong})${seasonBit}.`;
}

export function ReadingResultSummary({
  reading,
  bundle,
}: {
  reading: EngineReading;
  bundle: DiagnosticBundleDto;
}) {
  const weather = weatherFromBlocks(bundle);
  const force = forceOneLiner(reading);

  return (
    <section className="mirai-card space-y-4 p-5">
      <div>
        <p className="calm-kicker text-kairos-yang">Ton tirage</p>
        <h2 className="calm-serif mt-1 text-xl font-medium leading-snug text-kairos-text">
          Hexagramme {reading.primary.number}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-kairos-text/90">{bundle.whereYouAre}</p>
      </div>

      {weather && (
        <div className="rounded-lg border border-kairos-line bg-[#FAF8F3] px-3 py-2.5 text-sm text-kairos-text">
          <span className="font-medium text-kairos-yin">Météo du moment — </span>
          {weather}
        </div>
      )}

      {force && (
        <p className="text-sm text-kairos-text/90">
          <span className="font-medium text-kairos-yang">Rapport de force — </span>
          {force}
        </p>
      )}

      <div className="space-y-2 border-t border-kairos-line pt-4">
        <h3 className="text-sm font-medium text-kairos-yang">Ce qui décide</h3>
        <p className="text-sm leading-relaxed text-kairos-text/90">{bundle.pivotPoint}</p>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium text-kairos-yang">Ce qui s&apos;ouvre</h3>
        <p className="text-sm leading-relaxed text-kairos-text/90">{bundle.opensUp}</p>
      </div>

      <div className="space-y-2 border-t border-kairos-line pt-4">
        <h3 className="text-sm font-medium text-kairos-yang">Trois gestes pour les 7 prochains jours</h3>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-kairos-text/90">
          {bundle.decisions7d.map((d) => (
            <li key={d} className="leading-relaxed">
              {d}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}