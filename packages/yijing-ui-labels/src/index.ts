export * from "./hexagrams-fr.js";

export const CONTEXTS = [
  { id: "decision" as const, label: "Décision & Projet", icon: "◇" },
  { id: "relational" as const, label: "Relationnel", icon: "◎" },
  { id: "energy" as const, label: "Énergie & Équilibre", icon: "☯" },
  { id: "transition" as const, label: "Transition & Cap", icon: "↗" },
];

export const LINE_BEHAVIOR_CARDS = [
  {
    line: 7 as const,
    title: "Je tiens le cap",
    subtitle: "Affirmation stable, direction claire",
  },
  {
    line: 8 as const,
    title: "J'accueille et m'adapte",
    subtitle: "Souplesse stable, écoute active",
  },
  {
    line: 9 as const,
    title: "Je passe à l'action",
    subtitle: "Le mouvement devient visible",
  },
  {
    line: 6 as const,
    title: "Je lâche ou me retire",
    subtitle: "Un ancien mode se dissout",
  },
];

export const UI_RELATION_LABELS: Record<string, string> = {
  BiHe: "Harmonie",
  YongShengTi: "Soutien naturel",
  TiKeYong: "Maîtrise active",
  TiShengYong: "Fuite d'énergie",
  YongKeTi: "Pression extérieure",
};

export const FLOOR_METAPHORS: Record<number, string> = {
  1: "Rez-de-chaussée — d'où tu pars vraiment",
  2: "Centre intérieur — ce qui te nourrit",
  3: "Étage de transition — friction ou essai",
  4: "Seuil — rapport au dehors",
  5: "Poste de pilotage — là où tu décides",
  6: "Toit — clôture, limite, aboutissement",
};

/** Un seul mot par curseur (Mode B) */
export const FLOOR_SLIDER_KEYWORDS: Record<number, string> = {
  1: "Départ",
  2: "Racine",
  3: "Matière",
  4: "Seuil",
  5: "Cap",
  6: "Clôture",
};