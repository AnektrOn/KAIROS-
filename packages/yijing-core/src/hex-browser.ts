import {
  clearHexagramCache,
  putHexagram,
  setHexagramLazyLoader,
  type HexagramJson,
} from "./hex-cache.js";

export async function initBrowserHexagrams(baseUrl = "/hex"): Promise<void> {
  clearHexagramCache();
  setHexagramLazyLoader(null);
  const base = baseUrl.replace(/\/$/, "");
  await Promise.all(
    Array.from({ length: 64 }, async (_, i) => {
      const num = i + 1;
      const res = await fetch(`${base}/hex_${String(num).padStart(2, "0")}.json`);
      if (!res.ok) throw new Error(`Failed to load hexagram ${num}: ${res.status}`);
      const data = (await res.json()) as HexagramJson;
      putHexagram(num, data);
    }),
  );
}