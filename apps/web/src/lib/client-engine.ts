import {
  buildEngineReading,
  initBrowserHexagrams,
  type EngineReading,
  type ReadingInput,
} from "@kairos/yijing-core/browser";
import { composeDiagnostic } from "@kairos/narrative-engine";
import type { DiagnosticBundleDto } from "@kairos/yijing-contracts";
import type { NatalSignature } from "@kairos/bazi-profile";
import {
  computeStrategicWeather,
  weightReading,
  type ProfileRef,
} from "@kairos/temporal-collision";
import type { FundamentalProfile } from "@kairos/quiz-matrix";
import type { ReadingRecord } from "@/lib/db";

let hexReady: Promise<void> | null = null;

export function ensureHexagramsLoaded(): Promise<void> {
  if (!hexReady) {
    hexReady = initBrowserHexagrams("/hex");
  }
  return hexReady;
}

export async function runReading(
  input: ReadingInput,
  history: ReadingRecord[] = [],
): Promise<EngineReading> {
  await ensureHexagramsLoaded();
  const refs = history.map((h) => ({
    id: h.id,
    intentionHash: h.intentionHash ?? "",
    timestamp: h.createdAt,
    reading: h.engine,
  }));
  return buildEngineReading(input, refs);
}

export function diagnosticFor(
  engine: EngineReading,
  opts?: {
    natal?: NatalSignature | null;
    profile?: FundamentalProfile | null;
    profileSeed?: string;
  },
): DiagnosticBundleDto {
  const profileRef: ProfileRef | null = opts?.profile
    ? {
        weakFloorChronic: opts.profile.weakFloorChronic,
        pillarFloor: opts.profile.pillarFloor,
        deltaPattern: opts.profile.deltaPattern,
        fundamentalHexNumber: opts.profile.fundamentalHexNumber,
      }
    : null;
  const weather = opts?.natal
    ? computeStrategicWeather(opts.natal, new Date(), profileRef)
    : null;
  const flags = weightReading(
    profileRef,
    engine.mutating_positions,
    engine.cooldown.active,
  );
  return composeDiagnostic({
    engine,
    locale: "fr",
    profile: profileRef,
    weather,
    flags,
    profileSeed: opts?.profileSeed,
  });
}

export function profileToRef(p: FundamentalProfile): ProfileRef {
  return {
    weakFloorChronic: p.weakFloorChronic,
    pillarFloor: p.pillarFloor,
    deltaPattern: p.deltaPattern,
    fundamentalHexNumber: p.fundamentalHexNumber,
  };
}