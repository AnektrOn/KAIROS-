import { describe, expect, it } from "vitest";
import type { EngineReading } from "@kairos/yijing-core/browser";
import { composeDiagnostic } from "./compose.js";

const mockEngine = {
  context: "decision",
  primary: { number: 1, title: "Initiating", pinyin: "Qian" },
  yin_yang_balance: {
    primary: { yin_pct: 50, yang_pct: 50, gap_to_balance: 0 },
  },
  mutating_positions: [3],
  zhuXi: {
    rule: "1 mutant",
    excerpts: [{ verse: "Dragon lying low." }],
  },
} as unknown as EngineReading;

describe("narrative engine", () => {
  it("composes bundle", () => {
    const bundle = composeDiagnostic({ engine: mockEngine });
    expect(bundle.whereYouAre).toContain("Initiating");
    expect(bundle.disclaimers.length).toBeGreaterThan(0);
    expect(bundle.blocks.length).toBeGreaterThan(0);
  });
});