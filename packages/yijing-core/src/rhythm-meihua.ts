/**
 * Dérive (n1, n2) pour Meihua à partir d'une empreinte tactile (ms) + instant civil.
 * 100 % déterministe, sans texte utilisateur.
 */
export function rhythmToMeihuaNumbers(
  holdMs: number,
  tapIntervalMs: number | null,
  instant: Date = new Date(),
): [number, number] {
  const hold = Math.max(1, Math.round(Math.abs(holdMs)));
  const gap = Math.max(1, Math.round(Math.abs(tapIntervalMs ?? hold / 2)));
  const t = instant.getTime();
  const n1 = ((hold + (t % 86400000)) % 999) + 1;
  const n2 = ((gap + Math.floor(t / 1000)) % 999) + 1;
  return [n1, n2];
}

export function rhythmIntentionKey(
  holdMs: number,
  tapIntervalMs: number | null,
): string {
  return `rhythm:${Math.round(holdMs)}:${Math.round(tapIntervalMs ?? 0)}`;
}