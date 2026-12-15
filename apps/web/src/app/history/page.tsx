"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { v4 as uuid } from "uuid";
import {
  db,
  listReadingHistory,
  type ReadingRecord,
  type CheckInRecord,
} from "@/lib/db";
import { MemberShell } from "@/components/member/MemberShell";
import { BentoCard } from "@/components/member/BentoCard";

const fieldClass = "mirai-input w-full px-3 py-2.5 text-sm";

export default function HistoryPage() {
  const [items, setItems] = useState<ReadingRecord[]>([]);
  const [checkinId, setCheckinId] = useState<string | null>(null);
  const [form, setForm] = useState({
    moved: "",
    decisionKept: "partial",
    posture: "",
  });

  useEffect(() => {
    listReadingHistory().then(setItems);
  }, []);

  const due = items.filter(
    (i) => i.checkInDue && new Date(i.checkInDue) <= new Date(),
  );

  const submitCheckIn = async (readingId: string) => {
    const record: CheckInRecord = {
      id: uuid(),
      readingId,
      createdAt: new Date().toISOString(),
      moved: form.moved,
      decisionKept: form.decisionKept,
      posture: form.posture,
    };
    await db.checkins.put(record);
    setCheckinId(null);
    setForm({ moved: "", decisionKept: "partial", posture: "" });
    alert("Merci — boucle J+3 enregistrée.");
  };

  return (
    <MemberShell
      active="journal"
      title="Journal"
      subtitle={`${items.length} lecture${items.length !== 1 ? "s" : ""}${
        due.length ? ` · ${due.length} J+3` : ""
      }`}
    >
      <div className="member-bento">
        {due.length > 0 && (
          <BentoCard span="4x2" variant="accent">
            <p className="bento-kicker text-kairos-yang">Vérification J+3</p>
            <div className="mt-3 space-y-4">
              {due.map((d) => (
                <div key={d.id} className="space-y-2 text-sm">
                  <p className="font-medium text-kairos-text">{d.engine.primary.title}</p>
                  {checkinId === d.id ? (
                    <div className="grid gap-2 md:grid-cols-2">
                      <input
                        className={`${fieldClass} md:col-span-2`}
                        placeholder="Qu'est-ce qui a bougé ?"
                        value={form.moved}
                        onChange={(e) => setForm({ ...form, moved: e.target.value })}
                      />
                      <select
                        className={fieldClass}
                        value={form.decisionKept}
                        onChange={(e) =>
                          setForm({ ...form, decisionKept: e.target.value })
                        }
                      >
                        <option value="yes">Décision tenue</option>
                        <option value="partial">Partiellement</option>
                        <option value="no">Non</option>
                      </select>
                      <input
                        className={fieldClass}
                        placeholder="Posture Yin/Yang ?"
                        value={form.posture}
                        onChange={(e) => setForm({ ...form, posture: e.target.value })}
                      />
                      <button
                        type="button"
                        className="mirai-btn-primary mirai-touch-target px-4 py-2 text-xs md:col-span-2 md:w-fit"
                        onClick={() => submitCheckIn(d.id)}
                      >
                        Enregistrer
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="text-sm text-kairos-muted underline hover:text-kairos-text"
                      onClick={() => setCheckinId(d.id)}
                    >
                      Faire le check-in
                    </button>
                  )}
                </div>
              ))}
            </div>
          </BentoCard>
        )}

        {items.length === 0 && (
          <BentoCard span="4x2" className="items-center justify-center text-center">
            <p className="text-sm text-kairos-muted">
              Aucune lecture enregistrée.{" "}
              <Link href="/app" className="text-kairos-yang underline">
                Lancer un tirage
              </Link>
            </p>
          </BentoCard>
        )}

        {items.map((r, i) => (
          <BentoCard
            key={r.id}
            span={i === 0 ? "2x2" : "2x1"}
            variant={i === 0 ? "yin" : "default"}
            className={i === 0 ? "" : "md:col-span-2"}
          >
            <p className="bento-kicker">{r.engine.context}</p>
            <p className="calm-serif mt-1 text-base font-medium text-kairos-text md:text-lg">
              {r.engine.primary.title}
            </p>
            <p className="mt-auto pt-2 text-[11px] text-kairos-muted">
              {new Date(r.createdAt).toLocaleString("fr-FR")}
            </p>
          </BentoCard>
        ))}
      </div>
    </MemberShell>
  );
}