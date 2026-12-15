export const TRIGRAM_KEYS = [
  "Qian",
  "Dui",
  "Li",
  "Zhen",
  "Xun",
  "Kan",
  "Gen",
  "Kun",
] as const;

export type TrigramKey = (typeof TRIGRAM_KEYS)[number];