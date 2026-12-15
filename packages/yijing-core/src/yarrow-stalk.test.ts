import { describe, expect, it } from "vitest";
import {
  drawYarrowFromCuts,
  lineFromThreeChanges,
  YARROW_LINE_DISTRIBUTION,
} from "./yarrow-stalk.js";
import { drawLines } from "./draw.js";

describe("yarrow stalk cuts", () => {
  it("produces 6 valid lines", () => {
    const lines = drawYarrowFromCuts([0.3, 0.5, 0.7, 0.4, 0.6, 0.2]);
    expect(lines).toHaveLength(6);
    for (const l of lines) {
      expect([6, 7, 8, 9]).toContain(l);
    }
  });

  it("is deterministic", () => {
    const cuts = [0.42, 0.42, 0.42, 0.42, 0.42, 0.42];
    expect(drawYarrowFromCuts(cuts)).toEqual(drawYarrowFromCuts(cuts));
  });

  it("three changes yield 6/7/8/9 stalk counts", () => {
    const { line } = lineFromThreeChanges(48, [0.4, 0.55, 0.62]);
    expect([6, 7, 8, 9]).toContain(line);
  });

  it("legacy RNG distribution close to classic yarrow weights", () => {
    const tol = 0.03;
    const legacy = { 6: 0, 7: 0, 8: 0, 9: 0 };
    let state = 42;
    const rng = () => {
      state = (state * 1103515245 + 12345) & 0x7fffffff;
      return state / 0x80000000;
    };
    for (let t = 0; t < 2000; t++) {
      for (const line of drawLines("yarrow", t + 42)) {
        legacy[line]++;
      }
    }
    const total = 2000 * 6;
    for (const k of [6, 7, 8, 9] as const) {
      expect(Math.abs(legacy[k] / total - YARROW_LINE_DISTRIBUTION[k])).toBeLessThan(tol);
    }
  });
});