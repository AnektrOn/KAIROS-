import { describe, expect, it } from "vitest";
import { padXYToLine, sliderPositionToLine } from "./tactile-lines.js";

describe("tactile lines", () => {
  it("maps slider center to stable", () => {
    expect(sliderPositionToLine(0)).toBe(7);
    expect(sliderPositionToLine(0.2)).toBe(7);
    expect(sliderPositionToLine(-0.2)).toBe(8);
  });
  it("maps extremes to mutants", () => {
    expect(sliderPositionToLine(0.9)).toBe(9);
    expect(sliderPositionToLine(-0.9)).toBe(6);
  });
  it("maps pad quadrants", () => {
    expect(padXYToLine(0.8, 0.8)).toBe(9);
    expect(padXYToLine(-0.8, -0.1)).toBe(8);
  });
});