import { describe, expect, it } from "vitest";
import { computeNatalSignature } from "@kairos/bazi-profile";
import { QUESTIONS_FR, scoreQuiz } from "./index.js";

describe("quiz matrix", () => {
  it("has 24 questions", () => {
    expect(QUESTIONS_FR).toHaveLength(24);
  });

  it("scores fundamental profile", () => {
    const natal = computeNatalSignature({ year: 1990, month: 5, day: 10 });
    const answers: Record<string, string> = {};
    for (const q of QUESTIONS_FR) {
      answers[q.id] = q.choices[0]!.id;
    }
    const profile = scoreQuiz(answers, natal);
    expect(profile.fundamentalHexNumber).toBeGreaterThanOrEqual(1);
    expect(profile.fundamentalHexNumber).toBeLessThanOrEqual(64);
    expect(profile.weakFloorChronic).toBeGreaterThanOrEqual(1);
  });
});