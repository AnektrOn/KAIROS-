import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import {
  clearHexagramCache,
  setHexagramLazyLoader,
  type HexagramJson,
} from "./hex-cache.js";

let hexDir: string | null = null;

export function setHexagramDataDir(dir: string): void {
  hexDir = dir;
  clearHexagramCache();
  setHexagramLazyLoader((num) => {
    if (!hexDir) throw new Error("hexDir not set");
    const p = join(hexDir, `hex_${String(num).padStart(2, "0")}.json`);
    return JSON.parse(readFileSync(p, "utf-8")) as HexagramJson;
  });
}

export function resolveDefaultHexDir(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, "data", "hex"),
    join(here, "..", "data", "hex"),
    join(process.cwd(), "packages", "yijing-core", "data", "hex"),
    join(process.cwd(), "data", "hex"),
  ];
  for (const c of candidates) {
    try {
      readFileSync(join(c, "hex_01.json"));
      return c;
    } catch {
      /* next */
    }
  }
  throw new Error("HEXAGRAMS data directory not found");
}