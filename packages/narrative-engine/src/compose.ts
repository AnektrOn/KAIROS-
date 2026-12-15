import type { EngineReading } from "@kairos/yijing-core/browser";
import type { StrategicWeather, WeightedReadingFlags } from "@kairos/temporal-collision";
import type { ProfileRef } from "@kairos/temporal-collision";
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
  for (const e of engine.zhuXi.excerpts) {
    if (e.verse) return e.verse.split("\n").slice(0, 3).join(" ").replace(/\s+/g, " ").trim();
    if (e.text) return e.text.split(/\s+/).slice(0, 55).join(" ");
  }
  return engine.primary.title;
}

const FLOOR_FOCUS_FR: Record<number, string> = {
  1: "l'étage du départ",
  2: "ton centre intérieur",
  3: "l'étage d'essai et de friction",
  4: "le seuil avec le dehors",
  5: "le poste de décision",
  6: "l'aboutissement ou la limite",
};

function balanceSentence(yinPct: number, yangPct: number): string {
  if (yinPct === yangPct) {
    return "Réceptif (Yin) et actif (Yang) sont à égalité : ni fuite ni forcing — tiens le milieu.";
  }
  if (yinPct > yangPct) {
    return `Plutôt réceptif (${yinPct}% Yin, ${yangPct}% Yang) : écoute et consolide avant d'élargir.`;
  }
  return `Plutôt actif (${yangPct}% Yang, ${yinPct}% Yin) : le mouvement est visible, surveille la dispersion.`;
}

function mutationSentence(engine: EngineReading): string {
  const positions = engine.mutating_positions;
  if (positions.length === 0) {
    return "Aucun étage ne change : la lecture porte sur la situation dans son ensemble.";
  }
  if (positions.length === 1) {
    const p = positions[0]!;
    return `Un étage change — ${FLOOR_FOCUS_FR[p] ?? `étage ${p}`}. C'est lui qui porte la décision.`;
  }
  return `${positions.length} étages changent : compare la situation actuelle et la bascule.`;
}

const FLOOR_ACTIONS: Record<number, string[]> = {
  1: ["Lancer un geste minimal testable.", "Poser une date de départ.", "Couper une option floue."],
  2: ["Renforcer une habitude pivôt.", "Simplifier la charge.", "Recentrer une règle non négociable."],
  3: ["Nommer le conflit sans l’aggraver.", "Chercher un tiers neutre.", "Fixer un critère de sortie."],
  4: ["Écouter avant d’annoncer.", "Ouvrir une voie de repli.", "Aligner un allié clé."],
  5: ["Trancher avec une phrase courte.", "Assumer la conséquence visible.", "Retirer une ambiguïté."],
  6: ["Clôturer un fichier ouvert.", "Ritualiser la fin.", "Déléguer le reliquat."],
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
  const ctx = CONTEXT_NARRATIVE_HINTS[engine.context];
  const verse = excerptVerse(engine);
  const vi = variantIndex(
    input.profileSeed ?? "anon",
    engine.primary.number,
    new Date().toISOString().slice(0, 10),
  );

  const whereYouAre = [
    ctx.label,
    `Hexagramme n°${engine.primary.number}.`,
    balanceSentence(balance.yin_pct, balance.yang_pct),
    mutationSentence(engine),
  ].join(" ");

  const pivotParts = [engine.zhuXi.ruleSummaryFr];
  if (engine.mutating_positions.length === 1) {
    const p = engine.mutating_positions[0]!;
    pivotParts.push(`Concentre-toi sur ${FLOOR_FOCUS_FR[p] ?? `l'étage ${p}`} dans le schéma.`);
  }
  const pivotPoint = pivotParts.join(" ");

  const opensVariants = [
    engine.transformed
      ? `Si tu suis le levier identifié, la dynamique tend vers l'hexagramme n°${engine.transformed.number}. Ce n'est pas une prédiction : c'est la géométrie de la bascule.`
      : "Sans étage mutant, consolide la lecture globale avant de chercher un signe extérieur.",
    "Ne force pas hors séquence : la nucléaire indique la logique cachée, pas un raccourci magique.",
    "L'hexagramme opposé sert de sortie de secours, pas de chemin principal.",
  ];
  const opensUp = opensVariants[vi % opensVariants.length]!;

  const pillar = profile?.pillarFloor ?? 5;
  const actions = FLOOR_ACTIONS[pillar] ?? FLOOR_ACTIONS[5]!;
  const decisions7d = [
    actions[vi % 3]!,
    actions[(vi + 1) % 3]!,
    "Revoir dans 72 h avec un check-in honnête.",
  ] as [string, string, string];

  const blocks: DiagnosticBlock[] = [];

  if (input.weather) {
    blocks.push({
      id: "strategic_weather",
      title: "Météo stratégique",
      body: POSTURE_FR[input.weather.posture] ?? input.weather.posture,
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
    title: "Référence (texte Alfred Huang, anglais)",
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
      "Outil de lucidité décisionnelle, pas de prédiction magique.",
      "Extraits © structure Alfred Huang — usage éducatif.",
    ],
  };
}