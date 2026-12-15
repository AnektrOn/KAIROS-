import { describe, expect, it } from "vitest";
import { computeConstellation } from "./constellation.js";
import { rotateBitsLower, sectorFromAngle } from "./houtian.js";

describe("constellation", () => {
  it("deterministic output", () => {
    const input = {
      moi: { r: 0.5, theta: 0, weight: 1 },
      enjeu: { r: 0.7, theta: Math.PI / 2, weight: 1 },
      tension: { r: 0.4, theta: Math.PI, weight: 1.5 },
    };
    const a = computeConstellation(input);
    const b = computeConstellation(input);
    expect(a.lines).toEqual(b.lines);
    expect(a.lines).toHaveLength(6);
  });

  it("sector from angle south", () => {
    expect(sectorFromAngle(0)).toBeGreaterThanOrEqual(0);
    expect(sectorFromAngle(0)).toBeLessThan(8);
  });

  it("rotateBitsLower visits all 8 distinct trigrams", () => {
    const seen = new Set<string>();
    for (let step = 0; step < 8; step++) {
      seen.add(rotateBitsLower([1, 1, 1], step).join(","));
    }
    expect(seen.size).toBe(8);
    expect(seen.has("0,0,1")).toBe(true);
  });
});