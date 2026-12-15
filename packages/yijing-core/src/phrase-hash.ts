export function phraseToMeihuaNumbers(phrase: string): [number, number] {
  const norm = phrase.trim().toLowerCase().replace(/\s+/g, " ");
  let h1 = 2166136261;
  let h2 = 2166136261 ^ 0x9e3779b9;
  for (let i = 0; i < norm.length; i++) {
    const c = norm.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 16777619);
    h2 ^= c * 31;
    h2 = Math.imul(h2, 16777619);
  }
  const n1 = (h1 >>> 0) % 1000 || 1;
  const n2 = (h2 >>> 0) % 1000 || 1;
  return [n1, n2];
}

export function polarityMovementToLine(polarity: 0 | 1, movement: 0 | 1): 6 | 7 | 8 | 9 {
  if (polarity === 0 && movement === 0) return 8;
  if (polarity === 0 && movement === 1) return 6;
  if (polarity === 1 && movement === 0) return 7;
  return 9;
}