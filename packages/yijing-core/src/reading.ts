import { computeYinYangBalance } from "./balance.js";
import { bitsToHexInfo } from "./hex-cache.js";
import { analyzeLines } from "./line-algebra.js";
import { computeMeihuaTimeline, computeTiYong, seasonalStrengthFromElement } from "./meihua-ti-yong.js";
import { monthElementFromDate } from "./meihua-calendar.js";
import { selectZhuXiFocus } from "./zhu-xi.js";
import type { CoreReading, LineValue } from "./types.js";

export interface ComputeReadingOptions {
  method?: string;
  question?: string;
  lineNotes?: Record<string, string>;
  month?: number;
  seasonElement?: string;
  now?: Date;
}

export function computeReading(
  lines: LineValue[],
  options: ComputeReadingOptions = {},
): CoreReading {
  if (lines.length !== 6 || lines.some((v) => ![6, 7, 8, 9].includes(v))) {
    throw new Error("lines doit contenir exactement 6 entiers parmi {6, 7, 8, 9}.");
  }

  const primBits = lines.map((v) => (v === 7 || v === 9 ? 1 : 0));
  const mutating = lines
    .map((v, i) => (v === 6 || v === 9 ? i + 1 : 0))
    .filter((x) => x > 0);
  const transBits = primBits.map((b, i) =>
    mutating.includes(i + 1) ? 1 - b : b,
  );
  const nucBits = [...primBits.slice(1, 4), ...primBits.slice(2, 5)];
  const oppBits = primBits.map((b) => 1 - b);
  const invBits = [...primBits].reverse();

  const primary = bitsToHexInfo(primBits);
  const nuclear = bitsToHexInfo(nucBits);
  const transformed = mutating.length ? bitsToHexInfo(transBits) : null;
  const opposite = bitsToHexInfo(oppBits);
  const inverse = bitsToHexInfo(invBits);

  const zhu_xi_focus = selectZhuXiFocus(
    primary.number,
    transformed?.number ?? null,
    mutating,
  );
  const line_algebra = analyzeLines(primBits, mutating);

  const now = options.now ?? new Date();
  const month = options.month ?? now.getMonth() + 1;
  let ti_yong_meihua = computeTiYong(
    primBits,
    mutating.length ? transBits : null,
    mutating,
    month,
  );
  if (ti_yong_meihua && options.seasonElement) {
    const ss = seasonalStrengthFromElement(
      options.seasonElement,
      ti_yong_meihua.ti_element as string,
    );
    ti_yong_meihua = { ...ti_yong_meihua, seasonal_strength: ss };
  }
  const activeSeasonElement = options.seasonElement ?? monthElementFromDate(now);
  const meihua_timeline = computeMeihuaTimeline(
    primBits,
    nucBits,
    mutating.length ? transBits : null,
    mutating,
    activeSeasonElement,
  );

  return {
    timestamp: now.toISOString(),
    method: options.method ?? "manual",
    question: options.question ?? "",
    line_notes: options.lineNotes ?? {},
    lines_bottom_to_top: lines,
    mutating_positions: mutating,
    yin_yang_balance: {
      primary: computeYinYangBalance(primBits),
      transformed: mutating.length
        ? computeYinYangBalance(transBits)
        : null,
    },
    ti_yong_meihua: ti_yong_meihua as Record<string, unknown> | null,
    primary,
    nuclear,
    transformed,
    opposite,
    inverse,
    line_algebra,
    zhu_xi_focus,
    meihua_timeline: meihua_timeline as unknown as Record<string, unknown>,
  };
}