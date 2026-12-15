import { describe, expect, it } from "vitest";
import { computeNatalSignature } from "@kairos/bazi-profile";
import { computeStrategicWeather, weightReading } from "./weather.js";

describe("strategic weather", () => {
  it("returns posture", () => {
    const natal = computeNatalSignature({ year: 1988, month: 8, day: 8, hour: 8 });
    const w = computeStrategicWeather(natal, new Date("2026-06-15T09:00:00"));
    expect(["action_window", "consolidation", "vigilance"]).toContain(w.posture);
  });

  it("flags weak floor", () => {
    const flags = weightReading(
      {
        weakFloorChronic: 3,
        pillarFloor: 5,
        deltaPattern: "alignment",
        fundamentalHexNumber: 1,
      },
      [3],
      false,
    );
    expect(flags.hitsWeakFloor).toBe(true);
  });
});