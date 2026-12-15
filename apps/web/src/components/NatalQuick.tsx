"use client";

import { useState } from "react";
import type { NatalSignature } from "@kairos/bazi-profile";

export function NatalQuick({
  onSubmit,
}: {
  onSubmit: (birth: { year: number; month: number; day: number; hour?: number }) => void;
}) {
  const [year, setYear] = useState(1990);
  const [month, setMonth] = useState(6);
  const [day, setDay] = useState(15);
  const [hour, setHour] = useState("");

  return (
    <div className="mirai-card space-y-5 p-6">
      <div className="flex items-center justify-between">
        <span className="calm-kicker">01. Signature BaZi</span>
        <span className="rounded-full bg-[#EFECE4] px-2.5 py-0.5 text-[10px] font-medium text-kairos-yin">
          Local
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 text-xs">
        <label className="space-y-1.5">
          <span className="text-[11px] text-kairos-muted">Année</span>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="mirai-input w-full px-3.5 py-2.5 text-sm font-medium"
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-[11px] text-kairos-muted">Mois</span>
          <input
            type="number"
            value={month}
            min={1}
            max={12}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="mirai-input w-full px-3.5 py-2.5 text-sm font-medium"
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-[11px] text-kairos-muted">Jour</span>
          <input
            type="number"
            value={day}
            min={1}
            max={31}
            onChange={(e) => setDay(Number(e.target.value))}
            className="mirai-input w-full px-3.5 py-2.5 text-sm font-medium"
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-[11px] text-kairos-muted">Heure</span>
          <input
            type="number"
            value={hour}
            placeholder="—"
            min={0}
            max={23}
            onChange={(e) => setHour(e.target.value)}
            className="mirai-input w-full px-3.5 py-2.5 text-sm font-medium"
          />
        </label>
      </div>
      <button
        type="button"
        className="mirai-btn-primary mirai-touch-target flex w-full items-center justify-center gap-2 py-3.5"
        onClick={() =>
          onSubmit({
            year,
            month,
            day,
            hour: hour === "" ? undefined : Number(hour),
          })
        }
      >
        <span>Calculer l&apos;ancrage</span>
        <span>→</span>
      </button>
    </div>
  );
}

export function NatalSummary({ natal }: { natal: NatalSignature }) {
  return (
    <div className="mirai-card-inset p-4 text-sm">
      <p>
        Ton élément de base : <span className="font-medium text-kairos-yang">{natal.dayMasterElement}</span>
        {natal.hourUncertain ? " (heure estimée)" : ""}
      </p>
      <p className="mt-1 text-xs text-kairos-muted">
        Repères BaZi (année · mois · jour{natal.pillars.hour ? " · heure" : ""}) : {natal.pillars.year} · {natal.pillars.month} · {natal.pillars.day}
        {natal.pillars.hour ? ` · ${natal.pillars.hour}` : ""}
      </p>
    </div>
  );
}