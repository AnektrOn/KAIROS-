import type { LineValue } from "./types.js";

export type SeededRng = () => number;

export function createSeededRng(seed: number): SeededRng {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function drawLineValue(rng: SeededRng, method: "yarrow" | "coin"): LineValue {
  if (method === "coin") {
    const r = Math.floor(rng() * 8) + 1;
    if (r === 1) return 6;
    if (r <= 4) return 7;
    if (r <= 7) return 8;
    return 9;
  }
  const r = Math.floor(rng() * 16) + 1;
  if (r === 1) return 6;
  if (r <= 6) return 7;
  if (r <= 13) return 8;
  return 9;
}

/** Match Python random.Random.randint inclusive bounds via floor(rng * n) + 1 */
export function drawLines(method: "yarrow" | "coin" = "yarrow", seed?: number): LineValue[] {
  let state = seed ?? Math.floor(Math.random() * 0xffffffff);
  const rng = (): number => {
    state = (state * 1103515245 + 12345) >>> 0;
    return ((state >>> 16) & 0x7fff) / 0x8000;
  };
  if (seed !== undefined) {
    const pyLike = createSeededRng(seed);
    const lines: LineValue[] = [];
    for (let i = 0; i < 6; i++) {
      const r =
        method === "coin"
          ? Math.floor(pyLike() * 8) + 1
          : Math.floor(pyLike() * 16) + 1;
      let val: LineValue;
      if (method === "coin") {
        val = r === 1 ? 6 : r <= 4 ? 7 : r <= 7 ? 8 : 9;
      } else {
        val = r === 1 ? 6 : r <= 6 ? 7 : r <= 13 ? 8 : 9;
      }
      lines.push(val);
    }
    return lines;
  }
  const lines: LineValue[] = [];
  for (let i = 0; i < 6; i++) {
    lines.push(drawLineValue(rng, method));
  }
  return lines;
}

/** Python uses random.Random(seed).randint(1,n) — replicate for golden tests */
export function drawLinesPythonCompat(
  method: "yarrow" | "coin",
  seed: number,
): LineValue[] {
  let state = seed;
  const rng = () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x80000000;
  };
  const lines: LineValue[] = [];
  for (let i = 0; i < 6; i++) {
    const r =
      method === "coin"
        ? Math.floor(rng() * 8) + 1
        : Math.floor(rng() * 16) + 1;
    if (method === "coin") {
      lines.push(r === 1 ? 6 : r <= 4 ? 7 : r <= 7 ? 8 : 9);
    } else {
      lines.push(r === 1 ? 6 : r <= 6 ? 7 : r <= 13 ? 8 : 9);
    }
  }
  return lines;
}