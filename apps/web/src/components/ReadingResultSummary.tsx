"use client";

import type { DiagnosticBundleDto } from "@kairos/yijing-contracts";
import type { EngineReading, MeihuaTimeline } from "@kairos/yijing-core/browser";
import {
  UI_RELATION_LABELS,
  formatHexagramHeadline,
  getHexagramFr,
} from "@kairos/yijing-ui-labels";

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

function normalizeStateFr(raw?: string): string | undefined {
  if (!raw) return undefined;
  if (raw.startsWith("Wang")) return "à son apogée";
  if (raw.startsWith("Xiang")) return "soutenu";
  if (raw.startsWith("Xiu")) return "au repos";
  if (raw.startsWith("Qiu")) return "en retrait";
  if (raw.startsWith("Si")) return "affaibli";
  return raw;
}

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
  const season = SEASON_FR[ty.seasonal_strength?.season ?? ""] ?? ty.seasonal_strength?.season?.toLowerCase();
  const state = normalizeStateFr(ty.seasonal_strength?.state);
  const seasonBit =
    season && state ? ` · ${season} (${state})` : "";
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
  const hexFr = getHexagramFr(reading.primary.number);
  const transFr = reading.transformed
    ? getHexagramFr(reading.transformed.number)
    : undefined;
  const timeline = (reading.meihua_timeline ?? null) as MeihuaTimeline | null;

  return (
    <section className="mirai-card space-y-4 p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="calm-kicker text-kairos-yang">Ton tirage</p>
          {hexFr && (
            <span className="rounded-full bg-[#EFECE4] px-2.5 py-0.5 text-[11px] font-medium text-kairos-yang">
              {hexFr.theme}
            </span>
          )}
        </div>
        <h2 className="calm-serif mt-1 text-xl font-medium leading-snug text-kairos-text">
          {formatHexagramHeadline(reading.primary.number, reading.primary.title)}
        </h2>
        {hexFr && (
          <p className="mt-2 text-sm leading-relaxed text-kairos-text/95">{hexFr.mindset}</p>
        )}
        {hexFr && (
          <p className="mt-1 text-xs leading-relaxed text-kairos-muted">{hexFr.stance}</p>
        )}
        {transFr && reading.transformed && (
          <p className="mt-3 text-xs text-kairos-yin">
            Si la bascule se tient :{" "}
            <span className="font-medium text-kairos-text">
              {formatHexagramHeadline(reading.transformed.number, reading.transformed.title)}
            </span>
            {" · "}
            {transFr.theme}
          </p>
        )}
        <p className="mt-3 text-sm leading-relaxed text-kairos-text/90">{bundle.whereYouAre}</p>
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

      {timeline && (
        <div className="rounded-lg border border-kairos-line bg-[#FAF8F3] px-3 py-2.5 text-xs space-y-1 text-kairos-text/90">
          <p>
            <span className="font-medium text-kairos-yang">Trajectoire 3 temps : </span>
            {timeline.trend}
          </p>
          {timeline.counterEvidenceFr[0] && (
            <p className="text-kairos-mutant">{timeline.counterEvidenceFr[0]}</p>
          )}
        </div>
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