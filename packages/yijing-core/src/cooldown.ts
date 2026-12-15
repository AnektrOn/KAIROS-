export interface StoredReadingRef {
  id: string;
  intentionHash: string;
  timestamp: string;
  reading: unknown;
}

export interface CooldownCheck {
  active: boolean;
  until?: string;
  replayReadingId?: string;
  message?: string;
}

const COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function normalizeIntention(intention: string): string {
  return intention.trim().toLowerCase().replace(/\s+/g, " ");
}

export function intentionKey(intention: string, context: string): string {
  const norm = normalizeIntention(intention);
  const s = `${norm}|${context}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function checkIntentionCooldown(
  intention: string,
  context: string,
  history: StoredReadingRef[],
  now = Date.now(),
): CooldownCheck {
  const norm = normalizeIntention(intention);
  if (!norm) return { active: false };
  const hash = intentionKey(intention, context);
  for (const entry of history) {
    if (entry.intentionHash !== hash) continue;
    const ts = new Date(entry.timestamp).getTime();
    if (now - ts < COOLDOWN_MS) {
      return {
        active: true,
        until: new Date(ts + COOLDOWN_MS).toISOString(),
        replayReadingId: entry.id,
        message:
          "Hexagramme 4 (Enfance) : la même intention a déjà été explorée. Revois ce premier tirage avant un changement réel.",
      };
    }
  }
  return { active: false };
}