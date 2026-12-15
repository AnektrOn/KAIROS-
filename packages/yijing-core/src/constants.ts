export type TrigramName =
  | "Qian"
  | "Dui"
  | "Li"
  | "Zhen"
  | "Xun"
  | "Kan"
  | "Gen"
  | "Kun";

export const TRIGRAMS: Record<string, [TrigramName, string]> = {
  "1,1,1": ["Qian", "Heaven / Ciel"],
  "1,1,0": ["Dui", "Lake / Lac"],
  "1,0,1": ["Li", "Fire / Feu"],
  "1,0,0": ["Zhen", "Thunder / Tonnerre"],
  "0,1,1": ["Xun", "Wind / Bois-Vent"],
  "0,1,0": ["Kan", "Water / Eau"],
  "0,0,1": ["Gen", "Mountain / Montagne"],
  "0,0,0": ["Kun", "Earth / Terre"],
};

export const XIANTIAN_TO_BITS: Record<number, number[]> = {
  1: [1, 1, 1],
  2: [1, 1, 0],
  3: [1, 0, 1],
  4: [1, 0, 0],
  5: [0, 1, 1],
  6: [0, 1, 0],
  7: [0, 0, 1],
  8: [0, 0, 0],
};

export const TRIGRAM_ELEMENT: Record<TrigramName, string> = {
  Qian: "Metal",
  Dui: "Metal",
  Li: "Fire",
  Zhen: "Wood",
  Xun: "Wood",
  Kan: "Water",
  Gen: "Earth",
  Kun: "Earth",
};

export const SHENG_NEXT: Record<string, string> = {
  Wood: "Fire",
  Fire: "Earth",
  Earth: "Metal",
  Metal: "Water",
  Water: "Wood",
};

export const KE_NEXT: Record<string, string> = {
  Wood: "Earth",
  Earth: "Water",
  Water: "Fire",
  Fire: "Metal",
  Metal: "Wood",
};

export const KING_WEN_MATRIX: Record<string, number> = {
  "Qian,Qian": 1,
  "Kun,Kun": 2,
  "Zhen,Kan": 3,
  "Kan,Gen": 4,
  "Qian,Kan": 5,
  "Kan,Qian": 6,
  "Kan,Kun": 7,
  "Kun,Kan": 8,
  "Qian,Xun": 9,
  "Dui,Qian": 10,
  "Qian,Kun": 11,
  "Kun,Qian": 12,
  "Li,Qian": 13,
  "Qian,Li": 14,
  "Gen,Kun": 15,
  "Kun,Zhen": 16,
  "Zhen,Dui": 17,
  "Xun,Gen": 18,
  "Dui,Kun": 19,
  "Kun,Xun": 20,
  "Zhen,Li": 21,
  "Li,Gen": 22,
  "Kun,Gen": 23,
  "Zhen,Kun": 24,
  "Zhen,Qian": 25,
  "Qian,Gen": 26,
  "Zhen,Gen": 27,
  "Xun,Dui": 28,
  "Kan,Kan": 29,
  "Li,Li": 30,
  "Gen,Dui": 31,
  "Xun,Zhen": 32,
  "Gen,Qian": 33,
  "Qian,Zhen": 34,
  "Kun,Li": 35,
  "Li,Kun": 36,
  "Li,Xun": 37,
  "Dui,Li": 38,
  "Gen,Kan": 39,
  "Kan,Zhen": 40,
  "Dui,Gen": 41,
  "Zhen,Xun": 42,
  "Qian,Dui": 43,
  "Xun,Qian": 44,
  "Kun,Dui": 45,
  "Xun,Kun": 46,
  "Kan,Dui": 47,
  "Xun,Kan": 48,
  "Li,Dui": 49,
  "Xun,Li": 50,
  "Zhen,Zhen": 51,
  "Gen,Gen": 52,
  "Gen,Xun": 53,
  "Dui,Zhen": 54,
  "Li,Zhen": 55,
  "Gen,Li": 56,
  "Xun,Xun": 57,
  "Dui,Dui": 58,
  "Kan,Xun": 59,
  "Dui,Kan": 60,
  "Dui,Xun": 61,
  "Gen,Zhen": 62,
  "Li,Kan": 63,
  "Kan,Li": 64,
};

export const FLOOR_LABELS: Record<number, string> = {
  1: "L1 — Racine / départ",
  2: "L2 — Centre intérieur",
  3: "L3 — Transition",
  4: "L4 — Seuil extérieur",
  5: "L5 — Poste de pilotage",
  6: "L6 — Clôture / sommet",
};