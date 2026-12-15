export function variantIndex(seed: string, hex: number, day: string): number {
  let h = 2166136261;
  const s = `${seed}|${hex}|${day}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}