"use client";

import type { EngineReading } from "@kairos/yijing-core/browser";

function Bar({
  label,
  yinPct,
  yangPct,
  note,
}: {
  label: string;
  yinPct: number;
  yangPct: number;
  note?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs text-kairos-muted">
        <span>{label}</span>
        <span>
          {yinPct}% réceptif · {yangPct}% actif
        </span>
      </div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#EAE4D9]">
        <div
          className="h-full bg-kairos-yin"
          style={{ width: `${yinPct}%` }}
          title="Yin — réceptif"
        />
        <div
          className="h-full bg-kairos-yang"
          style={{ width: `${yangPct}%` }}
          title="Yang — actif"
        />
      </div>
      {note && <p className="text-xs leading-relaxed text-kairos-muted">{note}</p>}
    </div>
  );
}

function balanceNote(yinPct: number, yangPct: number, gap?: number): string | undefined {
  if (gap === 0 || (yinPct === 50 && yangPct === 50)) {
    return "Équilibre net entre réceptif et actif sur les six étages.";
  }
  if (gap !== undefined && gap > 0) {
    return `Encore ${gap} étage${gap > 1 ? "s" : ""} à ajuster pour une alternance parfaite haut/bas — ce n'est pas un défaut, c'est la texture du moment.`;
  }
  return undefined;
}

export function YinYangGauge({ reading }: { reading: EngineReading }) {
  const p = reading.yin_yang_balance.primary;
  const t = reading.yin_yang_balance.transformed;
  const gap = p.gap_to_balance ?? undefined;

  return (
    <section className="space-y-4">
      <p className="text-xs text-kairos-muted">
        Yin = réceptif, accueillir, consolider · Yang = actif, visible, trancher.
      </p>
      <Bar
        label="Maintenant"
        yinPct={p.yin_pct}
        yangPct={p.yang_pct}
        note={balanceNote(p.yin_pct, p.yang_pct, gap)}
      />
      {t && (
        <Bar
          label="Après bascule"
          yinPct={t.yin_pct}
          yangPct={t.yang_pct}
          note={balanceNote(t.yin_pct, t.yang_pct)}
        />
      )}
    </section>
  );
}