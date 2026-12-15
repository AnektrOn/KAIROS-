import Dexie, { type Table } from "dexie";
import type {
  DiagnosticBundleDto,
  EntitlementsDto,
  FundamentalProfileDto,
  KairosAccountDto,
  NatalSignatureDto,
} from "@kairos/yijing-contracts";
import type { EngineReading } from "@kairos/yijing-core/browser";

export interface ReadingRecord {
  id: string;
  createdAt: string;
  intentionHash?: string;
  tool?: string;
  engine: EngineReading;
  narrative?: DiagnosticBundleDto;
  checkInDue?: string;
  yinPct?: number;
  primaryHex?: number;
}

export interface CheckInRecord {
  id: string;
  readingId: string;
  createdAt: string;
  moved: string;
  decisionKept: string;
  posture: string;
}

export interface DailyMetric {
  id: string;
  date: string;
  yinPct: number;
  yangPct: number;
  primaryHex: number;
}

export interface AppStateRow {
  id: string;
  account?: KairosAccountDto;
  natal?: NatalSignatureDto;
  profile?: FundamentalProfileDto;
  entitlements: EntitlementsDto;
}

class KairosDB extends Dexie {
  readings!: Table<ReadingRecord, string>;
  checkins!: Table<CheckInRecord, string>;
  metrics!: Table<DailyMetric, string>;
  appState!: Table<AppStateRow, string>;

  constructor() {
    super("kairos");
    this.version(2).stores({
      readings: "id, createdAt, intentionHash, primaryHex",
      checkins: "id, readingId, createdAt",
      metrics: "id, date",
      appState: "id",
    });
  }
}

export const db =
  typeof window !== "undefined" ? new KairosDB() : (null as unknown as KairosDB);

const STATE_ID = "main";

export async function loadAppState(): Promise<AppStateRow> {
  if (typeof window === "undefined" || !db) {
    return {
      id: STATE_ID,
      entitlements: { p2Unlocked: false, p3Subscribed: false, aiPremium: false },
    };
  }
  const existing = await db.appState.get(STATE_ID);
  if (existing) return existing;
  const fresh: AppStateRow = {
    id: STATE_ID,
    entitlements: { p2Unlocked: false, p3Subscribed: false, aiPremium: false },
  };
  await db.appState.put(fresh);
  return fresh;
}

export async function saveAppState(
  patch: Partial<AppStateRow>,
): Promise<AppStateRow> {
  const cur = await loadAppState();
  const next = { ...cur, ...patch };
  await db.appState.put(next);
  return next;
}

/** Démo locale — profil fondamental uniquement (sans IA) */
export async function mockUnlockPaywall(): Promise<EntitlementsDto> {
  const cur = await loadAppState();
  const ent: EntitlementsDto = {
    ...cur.entitlements,
    p2Unlocked: true,
    unlockedAt: new Date().toISOString(),
  };
  await saveAppState({ entitlements: ent });
  return ent;
}

/** Abonnement Kairos+ : profil, cockpit et couche IA */
export async function mockActivateAiSubscription(): Promise<EntitlementsDto> {
  const ent: EntitlementsDto = {
    p2Unlocked: true,
    p3Subscribed: true,
    aiPremium: true,
    unlockedAt: new Date().toISOString(),
  };
  await saveAppState({ entitlements: ent });
  return ent;
}

export async function listReadingHistory(): Promise<ReadingRecord[]> {
  if (typeof window === "undefined" || !db) return [];
  return db.readings.orderBy("createdAt").reverse().toArray();
}

export async function saveReading(record: ReadingRecord): Promise<void> {
  await db.readings.put(record);
  const day = record.createdAt.slice(0, 10);
  const bal = record.engine.yin_yang_balance.primary;
  await db.metrics.put({
    id: day,
    date: day,
    yinPct: bal.yin_pct,
    yangPct: bal.yang_pct,
    primaryHex: record.engine.primary.number,
  });
}

export async function metricsRange(days: number): Promise<DailyMetric[]> {
  const all = await db.metrics.orderBy("date").reverse().limit(days).toArray();
  return all.reverse();
}

export async function exportAllJson(): Promise<string> {
  const [readings, checkins, state, metrics] = await Promise.all([
    db.readings.toArray(),
    db.checkins.toArray(),
    loadAppState(),
    db.metrics.toArray(),
  ]);
  return JSON.stringify({ readings, checkins, state, metrics }, null, 2);
}

export async function resetAllData(): Promise<void> {
  await Promise.all([
    db.readings.clear(),
    db.checkins.clear(),
    db.metrics.clear(),
    db.appState.clear(),
  ]);
}