"use client";

import { useState } from "react";
import Link from "next/link";
import type { NatalSignature } from "@kairos/bazi-profile";
import type { FundamentalProfile } from "@kairos/quiz-matrix";
import type { StrategicWeather } from "@kairos/temporal-collision";
import type { DiagnosticBundleDto } from "@kairos/yijing-contracts";
import type { EngineReading } from "@kairos/yijing-core/browser";
import { fetchAiInterpretation, type AiInterpretMode } from "@/lib/ai-client";

function buildContextSummary(input: {
  weather?: StrategicWeather | null;
  natal?: NatalSignature | null;
  profile?: FundamentalProfile | null;
  reading?: EngineReading | null;
  bundle?: DiagnosticBundleDto | null;
}): string {
  const parts: string[] = [];
  if (input.weather) {
    parts.push(`Météo: ${input.weather.posture}; ${input.weather.jieqi}`);
  }
  if (input.natal) {
    parts.push(`BaZi maître du jour: ${input.natal.dayMasterElement}`);
  }
  if (input.profile) {
    parts.push(
      `Profil structure #${input.profile.fundamentalHexNumber}, étage faible L${input.profile.weakFloorChronic}`,
    );
  }
  if (input.reading) {
    parts.push(
      `Hexagramme ${input.reading.primary.number} ${input.reading.primary.title}`,
    );
  }
  if (input.bundle) {
    parts.push(`Synthèse: ${input.bundle.whereYouAre.slice(0, 400)}`);
  }
  return parts.join("\n") || "Pas encore de lecture enregistrée.";
}

export function AiPremiumPanel({
  aiPremium,
  weather,
  natal,
  profile,
  reading,
  bundle,
}: {
  aiPremium: boolean;
  weather?: StrategicWeather | null;
  natal?: NatalSignature | null;
  profile?: FundamentalProfile | null;
  reading?: EngineReading | null;
  bundle?: DiagnosticBundleDto | null;
}) {
  const [mode, setMode] = useState<AiInterpretMode>("daily");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!aiPremium) {
    return <AiPremiumUpsell />;
  }

  async function run() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const contextSummary = buildContextSummary({
        weather,
        natal,
        profile,
        reading,
        bundle,
      });
      const res = await fetchAiInterpretation({
        mode,
        question: mode === "daily" ? undefined : question,
        contextSummary,
      });
      setResult(res.text);
      setDemo(res.demo);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mirai-card space-y-4 p-5">
      <div className="flex items-center justify-between">
        <span className="calm-kicker text-kairos-yang">Kairos+ · IA</span>
        {demo && (
          <span className="rounded-full bg-[#EFECE4] px-2 py-0.5 text-[10px] text-kairos-muted">
            Démo
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#F2EEE6] p-1 text-[11px] font-medium">
        {(
          [
            ["daily", "Quotidien"],
            ["question_short", "Court"],
            ["question_long", "Long"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`rounded-xl py-2 transition-colors ${
              mode === id ? "bg-white text-kairos-text shadow-sm" : "text-kairos-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode !== "daily" && (
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={3}
          placeholder="Votre question ou enjeu…"
          className="mirai-input w-full resize-none px-3.5 py-2.5 text-sm"
        />
      )}

      <button
        type="button"
        disabled={loading}
        onClick={() => void run()}
        className="mirai-btn-primary mirai-touch-target w-full py-3 text-sm disabled:opacity-60"
      >
        {loading ? "Analyse…" : "Obtenir l'interprétation"}
      </button>

      {error && <p className="text-sm text-kairos-yang">{error}</p>}
      {result && (
        <div className="mirai-card-inset whitespace-pre-wrap p-4 text-xs leading-relaxed text-kairos-text">
          {result}
        </div>
      )}
    </div>
  );
}

function AiPremiumUpsell() {
  return (
    <div className="mirai-card space-y-3 p-5 text-sm">
      <p className="calm-serif text-lg text-kairos-text">Interprétation IA</p>
      <p className="text-xs leading-relaxed text-kairos-muted">
        Quotidien personnalisé, questions court et long terme — réservé à l&apos;abonnement
        Kairos+.
      </p>
      <Link href="/subscribe" className="mirai-btn-primary mirai-touch-target flex w-full justify-center py-3 text-sm">
        Passer à Kairos+
      </Link>
    </div>
  );
}
