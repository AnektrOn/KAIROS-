import { KING_WEN_MATRIX, TRIGRAMS } from "./constants.js";
import type { HexagramInfo } from "./types.js";

export interface HexagramJson {
  number: number;
  pinyin: string;
  title: string;
  decision: string;
  commentary_symbol: string;
  yao_texts: Record<
    string,
    {
      label: string;
      verse: string;
      commentary: string;
    }
  >;
}

const cache = new Map<number, HexagramJson>();
let lazyLoad: ((num: number) => HexagramJson) | null = null;

export function setHexagramLazyLoader(
  loader: ((num: number) => HexagramJson) | null,
): void {
  lazyLoad = loader;
}

export function putHexagram(num: number, data: HexagramJson): void {
  cache.set(num, data);
}

export function clearHexagramCache(): void {
  cache.clear();
}

export function isHexagramCacheComplete(): boolean {
  return cache.size >= 64;
}

export function loadHexagram(num: number): HexagramJson {
  const cached = cache.get(num);
  if (cached) return cached;
  if (lazyLoad) {
    const data = lazyLoad(num);
    cache.set(num, data);
    return data;
  }
  throw new Error(
    `Hexagram ${num} not loaded. In browser call initBrowserHexagrams(); in Node call setHexagramDataDir().`,
  );
}

export function bitsToHexInfo(bits: number[]): HexagramInfo {
  const lowerKey = bits.slice(0, 3).join(",");
  const upperKey = bits.slice(3, 6).join(",");
  const lowerT = TRIGRAMS[lowerKey];
  const upperT = TRIGRAMS[upperKey];
  const num = KING_WEN_MATRIX[`${lowerT[0]},${upperT[0]}`];
  const data = loadHexagram(num);
  return {
    number: num,
    pinyin: data.pinyin,
    title: data.title,
    lower_trigram: `${lowerT[0]} (${lowerT[1]})`,
    upper_trigram: `${upperT[0]} (${upperT[1]})`,
    bits: [...bits],
  };
}