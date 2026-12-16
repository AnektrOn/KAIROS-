import type { EngineReading, LineAlgebraRow, MeihuaTimeline } from "@kairos/yijing-core/browser";
import type { ProfileRef, StrategicWeather, WeightedReadingFlags } from "@kairos/temporal-collision";
import { getHexagramFr } from "@kairos/yijing-ui-labels";
import { CONTEXT_NARRATIVE_HINTS } from "./context.js";
import { variantIndex } from "./variant.js";

export type Locale = "fr" | "en";

export interface DiagnosticBlock {
  id: string;
  title: string;
  body: string;
  sourceQuote?: string;
}

export interface DiagnosticBundle {
  locale: Locale;
  blocks: DiagnosticBlock[];
  whereYouAre: string;
  pivotPoint: string;
  opensUp: string;
  decisions7d: [string, string, string];
  disclaimers: string[];
}

const POSTURE_FR: Record<string, string> = {
  action_window: "Fenêtre d’action — le timing pousse à trancher proprement.",
  consolidation: "Jour de consolidation — renforce le centre avant d’élargir.",
  vigilance: "Vigilance — friction temporelle : ralentis d’un cran.",
};

function excerptVerse(engine: EngineReading): string {
  for (const e of engine.zhuXi?.excerpts ?? []) {
    if (e.verse) return e.verse.split("\n").slice(0, 3).join(" ").replace(/\s+/g, " ").trim();
    if (e.text) return e.text.split(/\s+/).slice(0, 55).join(" ");
  }
  return engine.primary.title;
}

const FLOOR_FOCUS_FR: Record<number, string> = {
  1: "l'étage du départ (L1)",
  2: "ton centre intérieur (L2)",
  3: "l'étage de friction et d'essai (L3)",
  4: "le seuil avec le dehors (L4)",
  5: "le poste de décision (L5)",
  6: "l'aboutissement ou la limite (L6)",
};

function balanceSentence(yinPct: number, yangPct: number, perfect?: boolean): string {
  const base =
    yinPct === yangPct
      ? "Équilibre exact entre réceptif (50% Yin) et actif (50% Yang) : ni fuite ni forcing."
      : yinPct > yangPct
        ? `Dominante réceptive (${yinPct}% Yin / ${yangPct}% Yang) : consolide tes appuis et écoute avant d'élargir.`
        : `Dominante active (${yangPct}% Yang / ${yinPct}% Yin) : le mouvement est engagé, surveille la dispersion.`;
  return perfect ? `${base} L'alternance haut/bas est déjà harmonieuse.` : base;
}

function mutationSentence(engine: EngineReading): string {
  const positions = engine.mutating_positions ?? [];
  if (positions.length === 0) {
    return "Aucun étage ne bascule : la figure se lit dans sa globalité.";
  }
  if (positions.length === 1) {
    const p = positions[0]!;
    return `Un seul étage bouge — ${FLOOR_FOCUS_FR[p] ?? `étage ${p}`}. C'est le levier décisif.`;
  }
  return `${positions.length} étages bougent (${positions.map((p) => `L${p}`).join(", ")}) : observe la transition entre l'état présent et l'issue.`;
}

function analyzeStructure(
  algebra: LineAlgebraRow[] | undefined,
  mutating: number[],
): { focusNote: string | null; summary: string | null } {
  if (!algebra || algebra.length === 0) return { focusNote: null, summary: null };

  const alignedCount = algebra.filter((r) => r.correct_position).length;
  const resonantPairs: string[] = [];
  for (const [a, b] of [
    [1, 4],
    [2, 5],
    [3, 6],
  ] as const) {
    const row = algebra.find((r) => r.position === a);
    if (row?.resonant_with === b) resonantPairs.push(`L${a}↔L${b}`);
  }

  const focusPos = mutating.length ? mutating[0]! : 5;
  const focusRow = algebra.find((r) => r.position === focusPos);
  let focusNote: string | null = null;
  if (focusRow) {
    const bits: string[] = [];
    if (focusRow.central) {
      bits.push(
        focusPos === 2
          ? "L2 occupe le centre intérieur (posture d'ancrage)"
          : "L5 occupe le poste de pilotage (levier d'autorité)",
      );
    }
    bits.push(
      focusRow.correct_position
        ? `l'étage L${focusPos} est à sa juste place`
        : `l'étage L${focusPos} est en décalage de rôle (friction à ajuster)`,
    );
    if (focusRow.resonant_with) {
      bits.push(`en résonance directe avec L${focusRow.resonant_with}`);
    } else {
      bits.push("sans appui direct en miroir : l'action doit d'abord se stabiliser de l'intérieur");
    }
    focusNote = bits.join(" ; ") + ".";
  }

  const summary = `${alignedCount}/6 étages sont alignés avec leur position naturelle. ${
    resonantPairs.length > 0
      ? `Résonances actives entre l'interne et l'externe : ${resonantPairs.join(", ")}.`
      : "Aucune résonance directe entre les étages bas et haut : l'alignement passe par la patience."
  }`;

  return { focusNote, summary };
}

const FLOOR_ACTIONS: Record<number, string[]> = {
  1: ["Poser un premier geste minimal testable dès aujourd'hui.", "Fixer une heure ou une date de départ nette."],
  2: ["Protéger ton socle quotidien avant d'ajouter une nouvelle charge.", "Recentrer une règle personnelle non négociable."],
  3: ["Nommer la friction réelle sans l'envenimer.", "Écrire le critère qui te fait passer ou renoncer."],
  4: ["Écouter l'interlocuteur clé avant de trancher.", "Prévoir une voie de repli propre avant l'annonce."],
  5: ["Formuler ta décision en une phrase courte et assumée.", "Retirer toute ambiguïté auprès des personnes concernées."],
  6: ["Clôturer un dossier ou une boucle restée ouverte.", "Acter la limite et déléguer ou arrêter le surplus."],
};

export interface ComposeInput {
  engine: EngineReading;
  locale?: Locale;
  profile?: ProfileRef | null;
  weather?: StrategicWeather | null;
  flags?: WeightedReadingFlags;
  profileSeed?: string;
}

export function composeDiagnostic(input: ComposeInput): DiagnosticBundle {
  const locale = input.locale ?? "fr";
  const engine = input.engine;
  const profile = input.profile;
  const balance = engine.yin_yang_balance.primary;
  const ctx = CONTEXT_NARRATIVE_HINTS[engine.context] ?? { label: "Situation actuelle" };
  const verse = excerptVerse(engine);
  const vi = variantIndex(
    input.profileSeed ?? "anon",
    engine.primary.number,
    new Date().toISOString().slice(0, 10),
  );

  const primFr = getHexagramFr(engine.primary.number);
  const primLabel = primFr
    ? `${primFr.titleFr} — « ${primFr.theme} »`
    : `n°${engine.primary.number} (${engine.primary.title})`;

  const nucFr = engine.nuclear ? getHexagramFr(engine.nuclear.number) : undefined;
  const transFr = engine.transformed ? getHexagramFr(engine.transformed.number) : undefined;

  const structure = analyzeStructure(engine.line_algebra, engine.mutating_positions ?? []);
  const timeline = (engine.meihua_timeline ?? null) as MeihuaTimeline | null;

  const whereYouAre = [
    `${ctx.label} · ${primLabel}.`,
    balanceSentence(balance.yin_pct, balance.yang_pct, balance.perfect_alternation),
    mutationSentence(engine),
  ]
    .filter(Boolean)
    .join(" ");

  const pivotParts: string[] = [];
  const ruleText = engine.zhuXi?.ruleSummaryFr ?? engine.zhuXi?.rule ?? "";
  if (ruleText) pivotParts.push(ruleText);
  if (structure.focusNote) pivotParts.push(structure.focusNote);
  if (timeline) {
    pivotParts.push(`Dynamique en 3 temps : ${timeline.trend}.`);
  }
  const pivotPoint = pivotParts.join(" ");

  let opensUp: string;
  if (engine.transformed) {
    const transLabel = transFr
      ? `Hexagramme n°${engine.transformed.number} — ${transFr.titleFr} (« ${transFr.theme} »)`
      : `Hexagramme n°${engine.transformed.number} (${engine.transformed.title})`;
    opensUp = `${transLabel}. ${transFr ? transFr.stance + " " : ""}Ce n'est pas une prédiction figée : c'est l'issue naturelle si la bascule engagée est tenue jusqu'au bout.`;
  } else {
    opensUp = [
      primFr ? primFr.stance : "Consolide la lecture globale avant de chercher un signe extérieur.",
      nucFr
        ? `En sous-couche, le moteur caché pointe vers « ${nucFr.titleFr} » (${nucFr.theme}) : ${nucFr.mindset}`
        : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  const focusFloor = engine.mutating_positions?.[0] ?? profile?.pillarFloor ?? 5;
  const floorActs = FLOOR_ACTIONS[focusFloor] ?? FLOOR_ACTIONS[5]!;
  const step1 = primFr?.stance ?? floorActs[0]!;
  const step2 = `${floorActs[vi % floorActs.length]!} (cible : ${FLOOR_FOCUS_FR[focusFloor] ?? `L${focusFloor}`})`;
  const step3 =
    timeline?.counterEvidenceFr?.[0] ??
    (input.flags?.hitsWeakFloor && profile
      ? `Garde-fou : ton étage fragile (L${profile.weakFloorChronic}) est sollicité — temporise avant d'accélérer.`
      : "Revoir à J+3 avec un check-in honnête sur ce qui a réellement bougé.");
  const decisions7d = [step1, step2, step3] as [string, string, string];

  const blocks: DiagnosticBlock[] = [];

  if (input.weather) {
    blocks.push({
      id: "strategic_weather",
      title: "Météo stratégique",
      body: POSTURE_FR[input.weather.posture] ?? input.weather.posture,
    });
  }

  if (timeline) {
    const caveats = timeline.counterEvidenceFr.length
      ? ` Points de vigilance : ${timeline.counterEvidenceFr.join(" ")}`
      : " Aucune contre-indication majeure sur le cycle présent.";
    blocks.push({
      id: "meihua_trajectory",
      title: `Trajectoire en 3 temps — ${timeline.trend}`,
      body: `Ta base (${timeline.tiElement === "Wood" ? "Bois" : timeline.tiElement === "Fire" ? "Feu" : timeline.tiElement === "Earth" ? "Terre" : timeline.tiElement === "Metal" ? "Métal" : "Eau"}) est ${timeline.tiStrong ? "portée par la saison" : "en retrait saisonnier"} (${timeline.tiSeasonLabel}). Soutiens : ${timeline.supportCount} · Drains : ${timeline.drainCount}.${caveats}`,
    });
  }

  if (engine.nuclear && nucFr) {
    blocks.push({
      id: "hidden_engine",
      title: `Ce qui travaille en silence — ${nucFr.titleFr}`,
      body: `« ${nucFr.theme} » : ${nucFr.mindset} ${nucFr.stance}`,
    });
  }

  if (structure.summary) {
    blocks.push({
      id: "line_structure",
      title: "Architecture des 6 étages",
      body: structure.summary,
    });
  }

  if (input.flags?.hitsWeakFloor && profile) {
    blocks.push({
      id: "weak_floor_alert",
      title: "Garde-fou",
      body: `Le mutant touche ton étage faible chronique (L${profile.weakFloorChronic}). Ralentis et ancre avant d’agir.`,
    });
  }

  if (profile) {
    blocks.push({
      id: "friction_natal",
      title: "Inné / acquis",
      body:
        profile.deltaPattern === "alignment"
          ? "Alignement : ton comportement colle à ta signature natale."
          : profile.deltaPattern === "overcompensation"
            ? "Sur-compensation : tu rigidifies un élément au-delà du natal."
            : "Fuite structurelle : l’énergie s’épuise sur un étage fragile.",
    });
  }

  blocks.push({
    id: "source_excerpt",
    title: "Référence classique (Alfred Huang, anglais)",
    body: verse,
    sourceQuote: engine.primary.title,
  });

  return {
    locale,
    blocks,
    whereYouAre,
    pivotPoint,
    opensUp,
    decisions7d,
    disclaimers: [
      "Miroir décisionnel déterministe : aucune prédiction magique, aucune probabilité fabriquée.",
      "Références Yi Jing & Meihua (Alfred Huang / Zhu Xi / structure Wu Xing) — 100 % local.",
    ],
  };
}