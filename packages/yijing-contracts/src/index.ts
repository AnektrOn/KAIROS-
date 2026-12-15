import { z } from "zod";

export const ContextCategorySchema = z.enum([
  "decision",
  "relational",
  "energy",
  "transition",
]);

export const LineValueSchema = z.union([
  z.literal(6),
  z.literal(7),
  z.literal(8),
  z.literal(9),
]);

export const ReadingMethodSchema = z.enum([
  "meihua_time",
  "meihua_numbers",
  "meihua_rhythm",
  "meihua_phrase",
  "tactile_sliders",
  "tactile_pad",
  "diagnostic",
  "yarrow",
  "yarrow_cuts",
  "breath",
  "constellation",
  "coin",
  "manual",
]);

export const WuXingElementSchema = z.enum([
  "Wood",
  "Fire",
  "Earth",
  "Metal",
  "Water",
]);

export const ElementVectorSchema = z.object({
  Wood: z.number(),
  Fire: z.number(),
  Earth: z.number(),
  Metal: z.number(),
  Water: z.number(),
});

export const NatalSignatureSchema = z.object({
  pillars: z.object({
    year: z.string(),
    month: z.string(),
    day: z.string(),
    hour: z.string().nullable(),
  }),
  dayMasterStem: z.string(),
  dayMasterElement: WuXingElementSchema,
  elementVectorInnate: ElementVectorSchema,
  hourUncertain: z.boolean(),
});

export const KairosAccountSchema = z.object({
  email: z.string().email(),
  displayName: z.string().max(80).optional(),
  createdAt: z.string().datetime(),
});

export const EntitlementsSchema = z.object({
  p2Unlocked: z.boolean(),
  p3Subscribed: z.boolean(),
  /** Interprétation IA quotidienne + questions court / long terme */
  aiPremium: z.boolean().optional(),
  unlockedAt: z.string().datetime().optional(),
});

export const FundamentalProfileSchema = z.object({
  version: z.literal(1),
  answers: z.record(z.string()),
  trigramDominantInternal: z.string(),
  trigramDominantExternal: z.string(),
  fundamentalHexNumber: z.number().int().min(1).max(64),
  nuclearHexNumber: z.number().int().min(1).max(64),
  floorScores: z.record(z.number()),
  weakFloorChronic: z.number().int().min(1).max(6),
  pillarFloor: z.number().int().min(1).max(6),
  elementAcquired: ElementVectorSchema,
  deltaE: ElementVectorSchema,
  deltaPattern: z.enum(["alignment", "overcompensation", "depletion"]),
});

export const DiagnosticBlockSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  sourceQuote: z.string().optional(),
});

export const DiagnosticBundleSchema = z.object({
  locale: z.enum(["fr", "en"]),
  blocks: z.array(DiagnosticBlockSchema),
  whereYouAre: z.string(),
  pivotPoint: z.string(),
  opensUp: z.string(),
  decisions7d: z.tuple([z.string(), z.string(), z.string()]),
  disclaimers: z.array(z.string()),
});

export const StrategicWeatherSchema = z.object({
  posture: z.enum(["action_window", "consolidation", "vigilance"]),
  scoreAction: z.number(),
  scoreConsolidation: z.number(),
  jieqi: z.string(),
  shichen: z.number(),
  dayPillar: z.string(),
  notes: z.array(z.string()),
});

export const ReadingInputSchema = z.object({
  context: ContextCategorySchema,
  method: ReadingMethodSchema,
  lines: z.array(LineValueSchema).length(6).optional(),
  intention: z.string().max(500).optional(),
  instant: z.string().datetime().optional(),
  meihuaNumbers: z.tuple([z.number().int(), z.number().int()]).optional(),
  meihuaPhrase: z.string().max(200).optional(),
  rhythmHoldMs: z.number().int().positive().optional(),
  rhythmTapIntervalMs: z.number().int().positive().nullable().optional(),
  yarrowCuts: z.array(z.number().min(0).max(1)).length(6).optional(),
  breathCycles: z
    .array(
      z.object({
        inhaleMs: z.number().int().positive(),
        exhaleMs: z.number().int().positive(),
      }),
    )
    .length(3)
    .optional(),
  fundamentalHexNumber: z.number().int().optional(),
  seed: z.number().int().optional(),
  useLunarCalendar: z.boolean().optional(),
});

export const ReadingNarrativeSchema = z.object({
  whereYouAre: z.string().min(20).max(4000),
  pivotPoint: z.string().min(10).max(2000),
  opensUp: z.string().min(10).max(2000),
  decisions7d: z.tuple([z.string(), z.string(), z.string()]),
  disclaimers: z.array(z.string()).min(1),
});

export const CheckInSchema = z.object({
  readingId: z.string(),
  moved: z.string().max(500),
  decisionKept: z.enum(["yes", "partial", "no"]),
  posture: z.string().max(300),
});

export type ContextCategory = z.infer<typeof ContextCategorySchema>;
export type ReadingInputDto = z.infer<typeof ReadingInputSchema>;
export type LineValue = z.infer<typeof LineValueSchema>;
export type ReadingNarrative = z.infer<typeof ReadingNarrativeSchema>;
export type CheckInDto = z.infer<typeof CheckInSchema>;
export type NatalSignatureDto = z.infer<typeof NatalSignatureSchema>;
export type KairosAccountDto = z.infer<typeof KairosAccountSchema>;
export type EntitlementsDto = z.infer<typeof EntitlementsSchema>;
export type FundamentalProfileDto = z.infer<typeof FundamentalProfileSchema>;
export type DiagnosticBundleDto = z.infer<typeof DiagnosticBundleSchema>;
export type StrategicWeatherDto = z.infer<typeof StrategicWeatherSchema>;

/** @deprecated Renommé ReadingNarrative — plus de script vocal */
export type HumanSynthesis = ReadingNarrative;