import { describe, expect, it } from "vitest";
import { ReadingInputSchema, ReadingNarrativeSchema } from "./index.js";

describe("contracts", () => {
  it("validates reading input", () => {
    const r = ReadingInputSchema.safeParse({
      context: "decision",
      method: "meihua_time",
    });
    expect(r.success).toBe(true);
  });

  it("validates deterministic narrative", () => {
    const r = ReadingNarrativeSchema.safeParse({
      whereYouAre: "x".repeat(25),
      pivotPoint: "y".repeat(25),
      opensUp: "z".repeat(25),
      decisions7d: ["a", "b", "c"],
      disclaimers: ["local only"],
    });
    expect(r.success).toBe(true);
  });
});