import { describe, expect, it } from "vitest";
import type { EngineReading } from "@kairos/yijing-core/browser";
import { composeDiagnostic } from "./compose.js";

const mockEngine = {
  context: "decision",
  primary: { number: 1, title: "Initiating", pinyin: "Qian" },
  nuclear: { number: 1, title: "Initiating", pinyin: "Qian" },
  transformed: { number: 44, title: "Encountering", pinyin: "Gou" },
  yin_yang_balance: {
    primary: { yin_pct: 50, yang_pct: 50, gap_to_balance: 0 },
  },
  mutating_positions: [3],
  line_algebra: [
    { position: 3, polarity: "Yang", mutating: true, correct_position: true, central: false, resonant_with: 6 },
  ],
  zhuXi: {
    rule: "1 mutant",
    ruleSummaryFr: "Un seul étage bouge : c'est lui qui décide de tout.",
    excerpts: [{ verse: "Dragon lying low." }],
  },
} as unknown as EngineReading;

describe("narrative engine", () => {
  it("composes rich French diagnostic bundle", () => {
    const bundle = composeDiagnostic({ engine: mockEngine });
    expect(bundle.whereYouAre).toContain("Initiating");
    expect(bundle.whereYouAre).toContain("Le Créateur");
    expect(bundle.opensUp).toContain("La Rencontre imprévue");
    expect(bundle.decisions7d).toHaveLength(3);
    expect(bundle.disclaimers.length).toBeGreaterThan(0);
    expect(bundle.blocks.some((b) => b.id === "hidden_engine")).toBe(true);
  });
});