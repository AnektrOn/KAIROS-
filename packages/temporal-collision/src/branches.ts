/** Paires de branches en 冲 (opposition). */
export const BRANCH_CHONG: Record<string, string> = {
  子: "午",
  午: "子",
  丑: "未",
  未: "丑",
  寅: "申",
  申: "寅",
  卯: "酉",
  酉: "卯",
  辰: "戌",
  戌: "辰",
  巳: "亥",
  亥: "巳",
};

export function branchOf(pillar: string): string {
  return pillar[1] ?? "";
}

export function stemOf(pillar: string): string {
  return pillar[0] ?? "";
}