import { checkIntentionCooldown, intentionKey } from "./cooldown.js";
import { drawLinesFromBreath, type BreathCycle } from "./breath-lines.js";
import { drawLines } from "./draw.js";
import { drawYarrowFromCuts } from "./yarrow-stalk.js";
import { drawMeihua, drawMeihuaLegacy } from "./meihua.js";
import { monthElementFromDate } from "./meihua-calendar.js";
import { phraseToMeihuaNumbers, polarityMovementToLine } from "./phrase-hash.js";
import { rhythmToMeihuaNumbers } from "./rhythm-meihua.js";
import { computeReading } from "./reading.js";
import { zhuXiPresentation } from "./zhu-xi.js";
import type { ContextCategory, LineValue, ReadingMethod, CoreReading } from "./types.js";
import type { StoredReadingRef, CooldownCheck } from "./cooldown.js";

export interface ReadingInput {
  context: ContextCategory;
  method: ReadingMethod;
  lines?: LineValue[];
  intention?: string;
  lineNotes?: Partial<Record<1 | 2 | 3 | 4 | 5 | 6, string>>;
  instant?: string;
  meihuaNumbers?: [number, number];
  meihuaPhrase?: string;
  rhythmHoldMs?: number;
  rhythmTapIntervalMs?: number | null;
  yarrowCuts?: number[];
  breathCycles?: BreathCycle[];
  fundamentalHexNumber?: number | null;
  seed?: number;
  useLunarCalendar?: boolean;
}

export interface EngineReading extends CoreReading {
  context: ContextCategory;
  readingMethod: ReadingMethod;
  zhuXi: ReturnType<typeof zhuXiPresentation>;
  cooldown: CooldownCheck;
  intentionHash?: string;
}

export function resolveLines(input: ReadingInput): {
  lines: LineValue[];
  meihuaMeta?: Record<string, unknown>;
  seasonElement?: string;
} {
  if (input.lines?.length === 6) {
    return { lines: input.lines };
  }
  const dt = input.instant ? new Date(input.instant) : new Date();
  const useLunar = input.useLunarCalendar !== false;

  switch (input.method) {
    case "yarrow":
      return { lines: drawLines("yarrow", input.seed) };
    case "yarrow_cuts": {
      const cuts = input.yarrowCuts ?? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
      return {
        lines: drawYarrowFromCuts(cuts),
        meihuaMeta: { yarrowCuts: cuts },
      };
    }
    case "breath": {
      const cycles = input.breathCycles ?? [
        { inhaleMs: 3000, exhaleMs: 3500 },
        { inhaleMs: 3100, exhaleMs: 3400 },
        { inhaleMs: 2900, exhaleMs: 3600 },
      ];
      const { lines, meta } = drawLinesFromBreath(
        cycles,
        input.fundamentalHexNumber ?? null,
      );
      return { lines, meihuaMeta: { breath: meta } };
    }
    case "constellation":
      if (input.lines?.length === 6) {
        return { lines: input.lines };
      }
      throw new Error("constellation requires 6 lines from @kairos/constellation-geo");
    case "coin":
      return { lines: drawLines("coin", input.seed) };
    case "meihua_time": {
      const { lines, meta } = drawMeihua(null, dt, useLunar);
      return {
        lines,
        meihuaMeta: meta as unknown as Record<string, unknown>,
        seasonElement: meta.seasonElement,
      };
    }
    case "meihua_numbers": {
      const nums = input.meihuaNumbers ?? [12, 45];
      const { lines, meta } = useLunar
        ? drawMeihua(nums, dt, true)
        : drawMeihuaLegacy(nums, dt);
      return {
        lines,
        meihuaMeta: meta as unknown as Record<string, unknown>,
        seasonElement: meta.seasonElement,
      };
    }
    case "meihua_phrase": {
      const nums = phraseToMeihuaNumbers(input.meihuaPhrase ?? "");
      const { lines, meta } = drawMeihua(nums, dt, useLunar);
      return {
        lines,
        meihuaMeta: { ...meta, phrase: input.meihuaPhrase, derivedNumbers: nums },
        seasonElement: meta.seasonElement,
      };
    }
    case "meihua_rhythm": {
      const hold = input.rhythmHoldMs ?? 800;
      const nums = rhythmToMeihuaNumbers(hold, input.rhythmTapIntervalMs ?? null, dt);
      const { lines, meta } = drawMeihua(nums, dt, useLunar);
      return {
        lines,
        meihuaMeta: {
          ...meta,
          derivedNumbers: nums,
          rhythmHoldMs: hold,
          rhythmTapIntervalMs: input.rhythmTapIntervalMs,
        },
        seasonElement: meta.seasonElement,
      };
    }
    default:
      throw new Error(`Cannot resolve lines for method ${input.method}`);
  }
}

export function buildEngineReading(
  input: ReadingInput,
  history: StoredReadingRef[] = [],
): EngineReading {
  const cooldownPre = input.intention
    ? checkIntentionCooldown(input.intention, input.context, history)
    : { active: false };

  if (cooldownPre.active && cooldownPre.replayReadingId) {
    const prev = history.find((h) => h.id === cooldownPre.replayReadingId);
    if (prev?.reading && typeof prev.reading === "object") {
      return {
        ...(prev.reading as EngineReading),
        cooldown: cooldownPre,
      };
    }
  }

  const resolved = resolveLines(input);
  const drawMethod =
    input.method === "diagnostic" ||
    input.method === "tactile_sliders" ||
    input.method === "tactile_pad" ||
    input.method === "constellation" ||
    input.method === "yarrow_cuts" ||
    input.method === "breath"
      ? "manual"
      : input.method.startsWith("meihua")
        ? "meihua"
        : input.method;

  const dt = input.instant ? new Date(input.instant) : new Date();
  const core = computeReading(resolved.lines, {
    method: drawMethod,
    question: input.intention ?? "",
    lineNotes: input.lineNotes as Record<string, string> | undefined,
    seasonElement: resolved.seasonElement ?? monthElementFromDate(dt),
    now: dt,
  });

  if (resolved.meihuaMeta) {
    core.meihua_meta = resolved.meihuaMeta;
  }

  const zhuXi = zhuXiPresentation(
    core.primary.number,
    core.transformed?.number ?? null,
    core.mutating_positions,
  );

  const intentionHash = input.intention
    ? intentionKey(input.intention, input.context)
    : undefined;

  return {
    ...core,
    context: input.context,
    readingMethod: input.method,
    zhuXi,
    cooldown: cooldownPre,
    intentionHash,
  };
}

export { polarityMovementToLine };