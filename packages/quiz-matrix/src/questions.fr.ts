import type { TrigramKey } from "./trigram-keys.js";

export interface ChoiceWeights {
  triInt?: Partial<Record<TrigramKey, number>>;
  triExt?: Partial<Record<TrigramKey, number>>;
  floors?: Partial<Record<1 | 2 | 3 | 4 | 5 | 6, number>>;
  elements?: Partial<Record<"Wood" | "Fire" | "Earth" | "Metal" | "Water", number>>;
}

export interface QuizChoice {
  id: string;
  label: string;
  weights: ChoiceWeights;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  choices: QuizChoice[];
}

const T = (k: TrigramKey, n = 1): Partial<Record<TrigramKey, number>> => ({ [k]: n });

function q(
  id: string,
  prompt: string,
  specs: [string, ChoiceWeights][],
): QuizQuestion {
  return {
    id,
    prompt,
    choices: specs.map(([label, weights], i) => ({
      id: `${id}_${i}`,
      label,
      weights,
    })),
  };
}

export const QUESTIONS_FR: QuizQuestion[] = [
  q("q01", "Sous pression immédiate, ton premier réflexe est :", [
    ["Trancher et prendre la tête", { triInt: T("Qian"), floors: { 5: 2 } }],
    ["Sentir le terrain et m’adapter", { triInt: T("Xun"), floors: { 4: 2 } }],
    ["Me protéger et observer", { triInt: T("Kan"), floors: { 2: 2 } }],
    ["Stabiliser le groupe", { triInt: T("Kun"), floors: { 6: 1 } }],
  ]),
  q("q02", "Face au monde, tu agis plutôt comme :", [
    ["Un initiateur visible", { triExt: T("Qian"), elements: { Metal: 1 } }],
    ["Un médiateur qui ouvre", { triExt: T("Dui"), elements: { Metal: 0.5 } }],
    ["Un feu qui galvanise", { triExt: T("Li"), elements: { Fire: 1 } }],
    ["Une force de rupture", { triExt: T("Zhen"), elements: { Wood: 1 } }],
  ]),
  q("q03", "Au démarrage d’un cycle, tu :", [
    ["Lances vite même imparfait", { floors: { 1: 2 }, triInt: T("Zhen") }],
    ["Attends le bon timing", { floors: { 1: -1 }, triInt: T("Gen") }],
    ["Collecte des preuves", { floors: { 1: 1 }, triInt: T("Kan") }],
    ["Cherches l’accord", { floors: { 1: 0 }, triInt: T("Kun") }],
  ]),
  q("q04", "Pour tenir le centre au milieu du chaos :", [
    ["Discipline stricte", { floors: { 2: 2 }, elements: { Earth: 1 } }],
    ["Souplesse relationnelle", { floors: { 2: 1 }, elements: { Water: 0.5 } }],
    ["Isolement tactique", { floors: { 2: -1 }, triInt: T("Gen") }],
    ["Rituel quotidien", { floors: { 2: 2 }, triExt: T("Kun") }],
  ]),
  q("q05", "Au seuil / conflit (L3), tu :", [
    ["Affrontes frontalement", { floors: { 3: 2 }, triExt: T("Zhen") }],
    ["Contourne par stratégie", { floors: { 3: 1 }, triExt: T("Xun") }],
    ["Gèles la décision", { floors: { 3: -2 }, triInt: T("Kan") }],
    ["Cherches un tiers", { floors: { 3: 0 }, triExt: T("Li") }],
  ]),
  q("q06", "Pour construire des alliances (L4) :", [
    ["Écoute avant de parler", { floors: { 4: 2 }, triExt: T("Xun") }],
    ["Impose une vision", { floors: { 4: 0 }, triExt: T("Qian") }],
    ["Évite les expositions", { floors: { 4: -1 }, triInt: T("Gen") }],
    ["Crée du lien émotionnel", { floors: { 4: 2 }, elements: { Fire: 0.5 } }],
  ]),
  q("q07", "Au moment de commander (L5) :", [
    ["Décision nette", { floors: { 5: 2 }, triExt: T("Qian") }],
    ["Délégation fine", { floors: { 5: 1 }, triExt: T("Kun") }],
    ["Hésitation chronique", { floors: { 5: -2 } }],
    ["Charisme qui entraîne", { floors: { 5: 2 }, triExt: T("Li") }],
  ]),
  q("q08", "Pour clôturer (L6) :", [
    ["Je lâche vraiment", { floors: { 6: 2 }, elements: { Water: 1 } }],
    ["Je ressassse", { floors: { 6: -2 } }],
    ["Je ritualise la fin", { floors: { 6: 1 }, triInt: T("Dui") }],
    ["Je fuis avant la fin", { floors: { 6: -1 }, triInt: T("Xun") }],
  ]),
  q("q09", "Ton énergie intérieure dominante :", [
    ["Métal — structure", { elements: { Metal: 2 }, triInt: T("Qian") }],
    ["Bois — élan", { elements: { Wood: 2 }, triInt: T("Zhen") }],
    ["Eau — profondeur", { elements: { Water: 2 }, triInt: T("Kan") }],
    ["Terre — ancrage", { elements: { Earth: 2 }, triInt: T("Kun") }],
  ]),
  q("q10", "Sur un projet, tu exposes :", [
    ["Très tôt", { triExt: T("Li"), floors: { 4: 1 } }],
    ["Quand c’est solide", { triExt: T("Gen"), floors: { 2: 1 } }],
    ["Jamais sans filet", { triExt: T("Kan"), floors: { 3: -1 } }],
    ["En vague selon l’audience", { triExt: T("Xun") }],
  ]),
  q("q11", "Un obstacle bloque : tu :", [
    ["Augmentes la pression", { triExt: T("Qian"), floors: { 5: 1 } }],
    ["Changes d’angle", { triExt: T("Xun"), floors: { 3: 1 } }],
    ["Te retires temporairement", { triInt: T("Gen"), floors: { 6: 1 } }],
    ["Négocies un compromis", { triExt: T("Dui"), floors: { 4: 1 } }],
  ]),
  q("q12", "Ta relation au risque :", [
    ["Calculé", { triInt: T("Kan"), elements: { Water: 1 } }],
    ["Impulsif assumé", { triInt: T("Zhen"), elements: { Wood: 1 } }],
    ["Évitant", { triInt: T("Gen"), floors: { 3: -1 } }],
    ["Souverain", { triInt: T("Qian"), elements: { Metal: 1 } }],
  ]),
  q("q13", "En équipe, on te demande souvent de :", [
    ["Décider", { triExt: T("Qian"), floors: { 5: 2 } }],
    ["Harmoniser", { triExt: T("Kun"), floors: { 4: 1 } }],
    ["Innover", { triExt: T("Zhen"), floors: { 1: 1 } }],
    ["Analyser", { triExt: T("Kan"), floors: { 2: 1 } }],
  ]),
  q("q14", "Quand tu perds le contrôle :", [
    ["Colère brève", { triInt: T("Li"), elements: { Fire: 2 } }],
    ["Retrait glacial", { triInt: T("Kan") }],
    ["Sur-contrôle rigide", { triInt: T("Gen"), floors: { 2: -1 } }],
    ["Dispersion", { triInt: T("Xun"), floors: { 6: -1 } }],
  ]),
  q("q15", "Ton mode d’apprentissage :", [
    ["Par l’action", { triInt: T("Zhen"), floors: { 1: 2 } }],
    ["Par les mentors", { triInt: T("Xun"), floors: { 4: 1 } }],
    ["Par la répétition", { triInt: T("Gen"), floors: { 2: 2 } }],
    ["Par l’intuition", { triInt: T("Kan"), elements: { Water: 1 } }],
  ]),
  q("q16", "Face à une figure d’autorité :", [
    ["Je me mesure", { triExt: T("Qian") }],
    ["Je me conforme", { triExt: T("Kun") }],
    ["Je négocie", { triExt: T("Dui") }],
    ["Je contourne", { triExt: T("Xun") }],
  ]),
  q("q17", "Sur 7 jours, tu tiens mieux :", [
    ["Un sprint", { floors: { 1: 2, 6: -1 } }],
    ["Un marathon", { floors: { 2: 2, 6: 2 } }],
    ["Des vagues", { floors: { 3: 1, 6: 1 } }],
    ["Des micro-pivots", { floors: { 4: 2, 5: 1 } }],
  ]),
  q("q18", "Ta faille récurrente :", [
    ["Démarrer trop tard", { floors: { 1: -2 } }],
    ["Perdre le centre", { floors: { 2: -2 } }],
    ["Grossir les conflits", { floors: { 3: -2 } }],
    ["Ne pas trancher", { floors: { 5: -2 } }],
  ]),
  q("q19", "Ta force récurrente :", [
    ["Cap d’initiative", { floors: { 1: 2 } }],
    ["Résilience", { floors: { 2: 2 } }],
    ["Lecture des gens", { floors: { 4: 2 } }],
    ["Vision", { floors: { 5: 2 } }],
  ]),
  q("q20", "Élément que tu surexposes volontairement :", [
    ["Feu", { elements: { Fire: 2 } }],
    ["Métal", { elements: { Metal: 2 } }],
    ["Bois", { elements: { Wood: 2 } }],
    ["Eau", { elements: { Water: 2 } }],
  ]),
  q("q21", "Quand tout va bien, tu :", [
    ["Accélères", { triExt: T("Zhen") }],
    ["Consolides", { triExt: T("Gen") }],
    ["Célèbres", { triExt: T("Li") }],
    ["Prépares la suite", { triExt: T("Kan") }],
  ]),
  q("q22", "Ton rapport à la fin des choses :", [
    ["Coupure nette", { floors: { 6: 2 }, triInt: T("Qian") }],
    ["Nostalgie", { floors: { 6: -1 }, elements: { Water: 1 } }],
    ["Transmission", { floors: { 6: 1 }, triExt: T("Xun") }],
    ["Recyclage", { floors: { 6: 1 }, triExt: T("Kun") }],
  ]),
  q("q23", "En négociation tendue :", [
    ["Je pose le cadre", { triExt: T("Qian"), floors: { 5: 1 } }],
    ["Je temporise", { triExt: T("Kan"), floors: { 4: 1 } }],
    ["Je fléchis pour gagner", { triExt: T("Xun") }],
    ["Je clarifie les faits", { triExt: T("Dui"), elements: { Metal: 1 } }],
  ]),
  q("q24", "Image qui te ressemble :", [
    ["Ciel / souveraineté", { triInt: T("Qian"), triExt: T("Qian") }],
    ["Feu / rayonnement", { triInt: T("Li"), triExt: T("Li") }],
    ["Montagne / silence", { triInt: T("Gen"), triExt: T("Gen") }],
    ["Vent / pénétration", { triInt: T("Xun"), triExt: T("Xun") }],
  ]),
];