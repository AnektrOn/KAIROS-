import { describe, expect, it } from "vitest";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { KING_WEN_MATRIX } from "./constants.js";
import { setHexagramDataDir, bitsToHexInfo } from "./hex-loader.js";
import { drawLines } from "./draw.js";
import { analyzeLines } from "./line-algebra.js";
import { selectZhuXiFocus } from "./zhu-xi.js";
import { gapToPerfectAlternation } from "./balance.js";
import { phraseToMeihuaNumbers, polarityMovementToLine } from "./phrase-hash.js";
import { checkIntentionCooldown, intentionKey } from "./cooldown.js";
import { drawMeihuaLegacy } from "./meihua.js";
import { monthElementFromDate } from "./meihua-calendar.js";
import { computeMeihuaTimeline, seasonalStrengthFromElement } from "./meihua-ti-yong.js";
import { computeReading } from "./reading.js";

const pkgRoot = dirname(dirname(fileURLToPath(import.meta.url)));
setHexagramDataDir(join(pkgRoot, "data", "hex"));

describe("King Wen bijection", () => {
  it("covers 64 hexagrams", () => {
    const nums = new Set(Object.values(KING_WEN_MATRIX));
    expect(nums.size).toBe(64);
  });
});

describe("line algebra", () => {
  it("flags resonance and centers", () => {
    const rows = analyzeLines([1, 0, 1, 0, 1, 0], []);
    expect(rows[1].central).toBe(true);
    expect(rows[4].central).toBe(true);
    expect(rows[0].resonant_with).toBe(4);
  });
});

describe("Zhu Xi mutation matrix", () => {
  it("0 mutants uses decision+symbol", () => {
    const z = selectZhuXiFocus(1, null, []);
    expect(z.selected_texts.length).toBe(2);
  });
  it("1 mutant uses line text", () => {
    const z = selectZhuXiFocus(50, 35, [1]);
    expect(z.selected_texts[0].verse).toBeTruthy();
  });
});

describe("yarrow distribution", () => {
  it("approximates canonical probabilities", () => {
    const counts = { 6: 0, 7: 0, 8: 0, 9: 0 };
    for (let i = 0; i < 80_000; i++) {
      for (const v of drawLines("yarrow")) {
        counts[v]++;
      }
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const pct = (n: number) => n / total;
    expect(pct(counts[6])).toBeGreaterThan(0.04);
    expect(pct(counts[6])).toBeLessThan(0.08);
    expect(pct(counts[7])).toBeGreaterThan(0.28);
    expect(pct(counts[8])).toBeGreaterThan(0.38);
    expect(pct(counts[9])).toBeGreaterThan(0.14);
  });
});

describe("meihua legacy numbers", () => {
  it("matches python fixture lines", () => {
    const { lines } = drawMeihuaLegacy([12, 45], new Date("2024-06-15T14:00:00"));
    const golden = computeReading(lines, { method: "meihua", month: 6 });
    expect(lines.filter((l) => l === 6 || l === 9).length).toBe(1);
    expect(golden.mutating_positions.length).toBe(1);
  });
});

describe("phrase hash stable", () => {
  it("is deterministic", () => {
    expect(phraseToMeihuaNumbers("test")).toEqual(phraseToMeihuaNumbers("test"));
    expect(phraseToMeihuaNumbers("test")).not.toEqual(
      phraseToMeihuaNumbers("other"),
    );
  });
});

describe("polarity mapping", () => {
  it("maps 2-bit classifier output", () => {
    expect(polarityMovementToLine(0, 0)).toBe(8);
    expect(polarityMovementToLine(1, 1)).toBe(9);
  });
});

describe("cooldown", () => {
  it("blocks repeat within 24h", () => {
    const now = Date.now();
    const intention = "same question";
    const hash = intentionKey(intention, "decision");
    const history = [
      {
        id: "a",
        intentionHash: hash,
        timestamp: new Date(now - 3600_000).toISOString(),
        reading: {},
      },
    ];
    const chk = checkIntentionCooldown(intention, "decision", history, now);
    expect(chk.active).toBe(true);
    expect(chk.replayReadingId).toBe("a");
  });
});

describe("balance gap", () => {
  it("computes distance to alternation", () => {
    expect(gapToPerfectAlternation([1, 1, 1, 1, 1, 1])).toBe(3);
    expect(gapToPerfectAlternation([1, 0, 1, 0, 1, 0])).toBe(0);
  });
});

describe("performance", () => {
  it("computeReading under 20ms", () => {
    const lines = [6, 7, 7, 7, 8, 7] as const;
    const start = performance.now();
    for (let i = 0; i < 200; i++) {
      bitsToHexInfo([1, 0, 1, 1, 0, 1]);
      computeReading([...lines]);
    }
    const elapsed = (performance.now() - start) / 200;
    expect(elapsed).toBeLessThan(20);
  });
});

describe("mingyu veracity upgrades", () => {
  it("detects Earth transition months via solar branch", () => {
    expect(monthElementFromDate(new Date("2026-04-15T12:00:00"))).toBe("Earth");
    expect(seasonalStrengthFromElement("Earth", "Earth").state).toContain("Wang");
    expect(seasonalStrengthFromElement("Earth", "Metal").state).toContain("Xiang");
  });

  it("computes 3-stage meihua timeline with counter-evidence", () => {
    const tl = computeMeihuaTimeline(
      [1, 1, 1, 0, 1, 0],
      [1, 1, 0, 1, 0, 1],
      [0, 1, 1, 0, 1, 0],
      [1],
      "Metal",
    );
    expect(tl.slots).toHaveLength(4);
    expect(tl.trend.length).toBeGreaterThan(3);
    expect(tl.canonicalMeihua).toBe(true);
  });
});