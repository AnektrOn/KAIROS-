export type WuXingElement = "Wood" | "Fire" | "Earth" | "Metal" | "Water";

export type ElementVector = Record<WuXingElement, number>;

export const STEM_ELEMENT: Record<string, WuXingElement> = {
  甲: "Wood",
  乙: "Wood",
  丙: "Fire",
  丁: "Fire",
  戊: "Earth",
  己: "Earth",
  庚: "Metal",
  辛: "Metal",
  壬: "Water",
  癸: "Water",
};

export const BRANCH_ELEMENT: Record<string, WuXingElement> = {
  子: "Water",
  丑: "Earth",
  寅: "Wood",
  卯: "Wood",
  辰: "Earth",
  巳: "Fire",
  午: "Fire",
  未: "Earth",
  申: "Metal",
  酉: "Metal",
  戌: "Earth",
  亥: "Water",
};

export function normalizeElementVector(v: ElementVector): ElementVector {
  const sum =
    v.Wood + v.Fire + v.Earth + v.Metal + v.Water || 1;
  return {
    Wood: v.Wood / sum,
    Fire: v.Fire / sum,
    Earth: v.Earth / sum,
    Metal: v.Metal / sum,
    Water: v.Water / sum,
  };
}

export function emptyElementVector(): ElementVector {
  return { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
}