import type { EngineReading } from "./engine.js";
import { UI_RELATION_LABELS } from "./meihua-ti-yong.js";
import { CONTEXT_NARRATIVE_HINTS } from "./narrative-context.js";

export interface ReadingNarrative {
  whereYouAre: string;
  pivotPoint: string;
  opensUp: string;
  decisions7d: [string, string, string];
  disclaimers: string[];
}

function excerptVerse(engine: EngineReading): string {
  for (const e of engine.zhuXi.excerpts) {
    if (e.verse) return e.verse.split("\n").slice(0, 2).join(" ").trim();
    if (e.text) return e.text.split(/\s+/).slice(0, 40).join(" ");
  }
  return engine.primary.title;
}

function relationLabel(engine: EngineReading): string | null {
  const ty = engine.ti_yong_meihua as {
    present_relation?: { code: string };
    ui_present?: string;
  } | null;
  if (!ty?.present_relation) return null;
  return (
    ty.ui_present ??
    UI_RELATION_LABELS[ty.present_relation.code] ??
    null
  );
}

export function buildDeterministicNarrative(
  engine: EngineReading,
): ReadingNarrative {
  const balance = engine.yin_yang_balance.primary;
  const gap = balance.gap_to_balance ?? 0;
  const ctxHint = CONTEXT_NARRATIVE_HINTS[engine.context];
  const verse = excerptVerse(engine);
  const rel = relationLabel(engine);

  const mutFloors = engine.mutating_positions.length
    ? `Étages en mouvement : L${engine.mutating_positions.join(", L")}.`
    : "Aucun étage en mouvement : la forme globale prime.";

  const whereYouAre = [
    `Contexte : ${ctxHint.label}.`,
    `Figure « ${engine.primary.title} » — ${balance.yin_pct}% Yin / ${balance.yang_pct}% Yang.`,
    gap === 0
      ? "Alternance Yin/Yang parfaite sur les six étages."
      : `Tu es à ${gap} bascule${gap > 1 ? "s" : ""} d'une alternance parfaite.`,
    mutFloors,
    rel ? `Rapport corps / situation : ${rel}.` : "",
    `Source (Huang) : ${verse}`,
  ]
    .filter(Boolean)
    .join(" ");

  const pivotPoint = [
    engine.zhuXi.ruleSummaryFr,
    engine.zhuXi.focusPositions.length
      ? `Focus lignes : ${engine.zhuXi.focusPositions.map((p) => `L${p}`).join(", ")}.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  const opensUp = engine.transformed
    ? `Si la posture actuelle se maintient, la bascule pointe vers « ${engine.transformed.title} » (${engine.yin_yang_balance.transformed?.yin_pct}% Yin / ${engine.yin_yang_balance.transformed?.yang_pct}% Yang après shift). Ce n'est ni fatalité ni promesse : c'est la géométrie de l'état présent.`
    : "Sans étage mutant, le tableau invite à consolider la lecture globale plutôt qu'à chercher un signe extérieur.";

  const focusFloor = engine.mutating_positions[0] ?? 5;
  const decisions7d: [string, string, string] = [
    ctxHint.decision1.replace("{floor}", `L${focusFloor}`),
    ctxHint.decision2,
    ctxHint.decision3,
  ];

  return {
    whereYouAre,
    pivotPoint,
    opensUp,
    decisions7d,
    disclaimers: [
      "Lecture conditionnelle à ta posture — aucune probabilité de réussite n'est calculée.",
      "Application 100 % locale : aucun texte généré par un modèle externe.",
    ],
  };
}