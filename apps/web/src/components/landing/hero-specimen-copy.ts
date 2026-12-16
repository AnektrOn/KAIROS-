/**
 * Copy + scene map for the scroll hero (6 pinned frames).
 * Camera language stays Lycoris KEYS; the story is KAIROS.
 */

export const HERO_NAV = [
  "Seuil",
  "Carte",
  "Méthode",
  "Posture",
  "Levier",
  "Agir",
] as const;

/** Human description of the six camera beats (for product / design). */
export const HERO_SCENE_BRIEF = [
  {
    id: 0,
    nav: "Seuil",
    camera: "Face légère, dragon large, bas de la scène",
    intent: "Nommer le blocage : une décision attend, tout reste flou.",
  },
  {
    id: 1,
    nav: "Carte",
    camera: "Plongée d’en haut (vue couronne)",
    intent: "La carte apparaît : on regarde la situation d’ensemble, pas le détail.",
  },
  {
    id: 2,
    nav: "Méthode",
    camera: "Dragon plus petit, légèrement haut",
    intent: "Les outils locaux : BaZi, Yi Jing, constellation, synthèse — sans voyance.",
  },
  {
    id: 3,
    nav: "Posture",
    camera: "Contre-plongée, dragon large",
    intent: "Trois mots d’ancrage : Miroir · Local · Sans voyance.",
  },
  {
    id: 4,
    nav: "Levier",
    camera: "Dragon décalé à droite, texte à gauche",
    intent: "Le point de bascule : voir où ça coince avant d’agir.",
  },
  {
    id: 5,
    nav: "Agir",
    camera: "Vue de dessous, dragon en haut du cadre",
    intent: "Sortir de la boucle : gratuit, app, Kairos+ — crédits modèle inclus.",
  },
] as const;

export const HERO_COPY = {
  name: "KAIROS",
  studio: "KAIROS",
  coverEyebrow: "Miroir",
  coverAside: ["Décision", "Locale", "Claire"] as [string, string, string],
  coverWordMark: "Clarté",
  coverCredit: "Pensé pour",
  coverMeta: [
    ["KAIROS", "Miroir"],
    ["Yi Jing", "BaZi local"],
    ["Sans", "voyance"],
    ["Tirage", "sur appareil"],
  ] as [string, string][],
  description:
    "Quand une décision importante bloque : miroir Yi Jing et BaZi calculés sur votre appareil — pour voir où ça coince avant d’agir. Pas de prédiction magique.",
  specs: [
    "Yi Jing déterministe",
    "BaZi calculé en local",
    "Constellation 3 pions",
    "Synthèse sans chatbot",
    "Kairos+ IA optionnelle",
  ],
  crownCaption: "02 — La carte, vue d’ensemble",
  methodLeft: [
    { label: "ANCRAGE", rows: ["BaZi", "Natal", "Temps"] },
    { label: "SITUATION", rows: ["3 pions", "Tension"] },
    { label: "LECTURE", rows: ["Hexagramme", "Yin / Yang", "Six étages"] },
  ],
  methodRight: [
    { label: "MOTEUR", rows: ["Local", "IndexedDB", "PWA"] },
    { label: "LIMITE", rows: ["Pas d’oracle", "Votre jugement"] },
    { label: "OPTION", rows: ["Kairos+", "Court terme", "Long terme"] },
  ],
  methodSubtitle: "Méthode",
  methodEmpty: "Survolez",
  methodHint: "UN MOT DU MÉTIER",
  methodFooter: ["Tirage", "Posture", "Levier", "Pistes"],
  statementLines: ["Miroir", "Local", "Clair"] as [string, string, string],
  statementAside: "Stratégie",
  tagline: [
    { text: "Voir" },
    { text: "où", small: true },
    { text: "ça coince" },
    { text: "avant d’agir", small: true },
  ],
  taglineHint: "KAIROS — le levier avant le prochain pas",
  multilingual: "Tran·cher·sans·brouillard",
  ligatureWord: "Décider",
  finaleTitle: "Trois temps pour sortir de la boucle",
  finalePairs: [
    { label: "Étape", value: "BaZi", sublabel: "Puis", subvalue: "Carte" },
    { label: "Étape", value: "Tirage", sublabel: "Puis", subvalue: "Levier" },
    { label: "Option", value: "Kairos+", sublabel: "Fil", subvalue: "IA" },
  ],
  finaleAside: "Local",
  links: [
    { label: "COMMENCER — GRATUIT", href: "/signup" },
    { label: "OUVRIR L’APP", href: "/app" },
  ] as [{ label: string; href: string }, { label: string; href: string }],
} as const;
