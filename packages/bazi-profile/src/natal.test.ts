import { describe, expect, it } from "vitest";
import { computeNatalSignature, fourPillarsAtInstant } from "./natal.js";

describe("natal signature", () => {
  it("computes four pillars and day master", () => {
    const sig = computeNatalSignature({
      year: 1990,
      month: 6,
      day: 15,
      hour: 14,
    });
    expect(sig.pillars.day.length).toBeGreaterThanOrEqual(2);
    expect(sig.dayMasterElement).toBeTruthy();
    const sum =
      sig.elementVectorInnate.Wood +
      sig.elementVectorInnate.Fire +
      sig.elementVectorInnate.Earth +
      sig.elementVectorInnate.Metal +
      sig.elementVectorInnate.Water;
    expect(sum).toBeCloseTo(1, 3);
  });

  it("flags hour uncertain without hour", () => {
    const sig = computeNatalSignature({
      year: 1985,
      month: 3,
      day: 20,
    });
    expect(sig.hourUncertain).toBe(true);
    expect(sig.pillars.hour).toBeNull();
  });

  it("instant pillars", () => {
    const p = fourPillarsAtInstant(new Date("2024-01-15T10:00:00"));
    expect(p.day).toBeTruthy();
    expect(p.hour).toBeTruthy();
  });
});