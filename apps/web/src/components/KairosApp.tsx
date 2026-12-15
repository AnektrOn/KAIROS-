"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { v4 as uuid } from "uuid";
import { computeNatalSignature, type NatalSignature } from "@kairos/bazi-profile";
import { computeConstellation } from "@kairos/constellation-geo";
import { scoreQuiz, type FundamentalProfile } from "@kairos/quiz-matrix";
import { computeStrategicWeather, type StrategicWeather } from "@kairos/temporal-collision";
import { intentionKey, type EngineReading } from "@kairos/yijing-core/browser";
import type { ContextCategory, DiagnosticBundleDto } from "@kairos/yijing-contracts";

import { SixFloorsMap } from "./SixFloorsMap";
import { YinYangGauge } from "./YinYangGauge";
import { ForceIndicator } from "./ForceIndicator";
import { SynthesisBlocks } from "./SynthesisBlocks";
import { ReadingResultSummary } from "./ReadingResultSummary";
import { NatalQuick, NatalSummary } from "./NatalQuick";
import { ConstellationBoard } from "./ConstellationBoard";
import { PaywallGate } from "./PaywallGate";
import { QuizFlow } from "./QuizFlow";
import { YarrowCuts } from "./YarrowCuts";
import { BreathCapture } from "./BreathCapture";
import { OnboardingModal } from "./OnboardingModal";
import { AiPremiumPanel } from "./AiPremiumPanel";
import { MemberShell } from "@/components/member/MemberShell";
import { TunnelRail } from "@/components/tunnel/TunnelRail";

import { runReading, diagnosticFor, ensureHexagramsLoaded } from "@/lib/client-engine";
import { normalizeEntitlements } from "@/lib/account";
import {
  saveReading,
  listReadingHistory,
  loadAppState,
  saveAppState,
  mockUnlockPaywall,
  mockActivateAiSubscription,
  metricsRange,
  exportAllJson,
  resetAllData,
  type ReadingRecord,
} from "@/lib/db";

type Phase =
  | "p1_natal"
  | "p1_constellation"
  | "p1_result"
  | "paywall"
  | "p2_quiz"
  | "p2_dossier"
  | "p3_cockpit"
  | "p3_tool_yarrow"
  | "p3_tool_breath"
  | "p3_tool_constellation"
  | "result";

type TunnelStep = 1 | 2 | 3;

const ONBOARDING_KEY = "kairos_onboarding_done";

const TUNNEL_SUBTITLES: Record<TunnelStep, string> = {
  1: "Clarté intérieure",
  2: "Équilibre & axe",
  3: "Présence attentive",
};

const PHASE_META: Record<Phase, { step: TunnelStep; showContext: boolean }> = {
  p1_natal: { step: 1, showContext: true },
  p1_constellation: { step: 1, showContext: true },
  p1_result: { step: 1, showContext: false },
  paywall: { step: 1, showContext: false },
  p2_quiz: { step: 2, showContext: false },
  p2_dossier: { step: 2, showContext: false },
  p3_cockpit: { step: 3, showContext: true },
  p3_tool_yarrow: { step: 3, showContext: true },
  p3_tool_breath: { step: 3, showContext: true },
  p3_tool_constellation: { step: 3, showContext: true },
  result: { step: 3, showContext: false },
};

export function KairosApp() {
  const [ready, setReady] = useState(false);
  const [hexError, setHexError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [opError, setOpError] = useState<string | null>(null);

  const [phase, setPhase] = useState<Phase>("p1_natal");
  const [context, setContext] = useState<ContextCategory>("decision");
  const [natal, setNatal] = useState<NatalSignature | null>(null);
  const [profile, setProfile] = useState<FundamentalProfile | null>(null);
  const [entitlements, setEntitlements] = useState({
    p2Unlocked: false,
    p3Subscribed: false,
    aiPremium: false,
  });

  const [reading, setReading] = useState<EngineReading | null>(null);
  const [bundle, setBundle] = useState<DiagnosticBundleDto | null>(null);
  const [history, setHistory] = useState<ReadingRecord[]>([]);
  const [metrics, setMetrics] = useState<{ date: string; yinPct: number }[]>([]);

  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideStep, setGuideStep] = useState(0);

  const openGuide = (step = 0) => {
    setGuideStep(step);
    setGuideOpen(true);
  };

  const closeGuide = () => {
    setGuideOpen(false);
    try {
      window.localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {
      /* ignore private mode */
    }
  };

  const loadCorpus = useCallback(() => {
    setHexError(null);
    ensureHexagramsLoaded()
      .then(() => {
        setHexError(null);
        setReady(true);
      })
      .catch((err) => {
        console.error(err);
        setHexError(
          "Impossible de charger le corpus des 64 hexagrammes (/hex/hex_*.json). Vérifie le serveur local puis réessaie.",
        );
        setReady(true);
      });
  }, []);

  const refreshHistoryAndMetrics = useCallback(async () => {
    const [hist, m] = await Promise.all([listReadingHistory(), metricsRange(30)]);
    setHistory(hist);
    setMetrics(m.map((x) => ({ date: x.date, yinPct: x.yinPct })));
  }, []);

  useEffect(() => {
    loadCorpus();
    loadAppState().then((s) => {
      const normalized = normalizeEntitlements(s.entitlements);
      if (s.natal) setNatal(s.natal as NatalSignature);
      if (s.profile) setProfile(s.profile as FundamentalProfile);
      setEntitlements(normalized);

      if (s.profile) setPhase("p3_cockpit");
      else if (normalized.p2Unlocked && s.natal) setPhase("p2_quiz");
      else if (s.natal) setPhase("p1_constellation");
      else {
        try {
          if (window.localStorage.getItem(ONBOARDING_KEY) !== "1") {
            setGuideStep(0);
            setGuideOpen(true);
          }
        } catch {
          setGuideOpen(true);
        }
      }
    });
    refreshHistoryAndMetrics();
  }, [loadCorpus, refreshHistoryAndMetrics]);

  const runTool = async (fn: () => Promise<void>) => {
    setLoading(true);
    setOpError(null);
    try {
      await fn();
    } catch (err) {
      console.error(err);
      setOpError(err instanceof Error ? err.message : "Erreur lors du calcul local.");
    } finally {
      setLoading(false);
    }
  };

  const finishReading = async (engine: EngineReading, tool: string) => {
    const diag = diagnosticFor(engine, {
      natal,
      profile,
      profileSeed: profile?.fundamentalHexNumber.toString(),
    });
    setReading(engine);
    setBundle(diag);

    if (!engine.cooldown.active) {
      const record: ReadingRecord = {
        id: uuid(),
        createdAt: new Date().toISOString(),
        intentionHash: engine.intentionHash,
        tool,
        engine,
        narrative: diag,
        checkInDue: new Date(Date.now() + 3 * 86400_000).toISOString(),
        yinPct: engine.yin_yang_balance.primary.yin_pct,
        primaryHex: engine.primary.number,
      };
      await saveReading(record);
      await refreshHistoryAndMetrics();
    }
    setPhase("result");
  };

  const handleConstellation = (
    input: Parameters<typeof computeConstellation>[0],
    targetPhase: "p1_result" | "result",
  ) =>
    runTool(async () => {
      const c = computeConstellation(input);
      const intention = intentionKey(JSON.stringify(input), context);
      const engine = await runReading(
        { context, method: "constellation", lines: c.lines, intention },
        history,
      );
      if (targetPhase === "p1_result") {
        const diag = diagnosticFor(engine, { natal, profile: null });
        setReading(engine);
        setBundle(diag);
        setPhase("p1_result");
      } else {
        await finishReading(engine, "constellation");
      }
    });

  const handleResetAll = async () => {
    await resetAllData();
    try {
      window.localStorage.removeItem(ONBOARDING_KEY);
    } catch {
      /* ignore */
    }
    setNatal(null);
    setProfile(null);
    setEntitlements({ p2Unlocked: false, p3Subscribed: false, aiPremium: false });
    setReading(null);
    setBundle(null);
    setHistory([]);
    setMetrics([]);
    setConfirmReset(false);
    setPhase("p1_natal");
  };

  const goTunnelStep = (step: TunnelStep) => {
    if (step === 1) {
      setPhase(natal ? "p1_constellation" : "p1_natal");
      return;
    }
    if (step === 2) {
      if (!natal) return setPhase("p1_natal");
      if (!entitlements.p2Unlocked) return setPhase("paywall");
      return setPhase(profile ? "p2_dossier" : "p2_quiz");
    }
    if (profile) return setPhase("p3_cockpit");
    if (!natal) return setPhase("p1_natal");
    setPhase(entitlements.p2Unlocked ? "p2_quiz" : "paywall");
  };

  const weather = useMemo(
    () => (natal ? computeStrategicWeather(natal, new Date(), profile) : null),
    [natal, profile],
  );

  const { step: activeStep, showContext: showContextPicker } = PHASE_META[phase];

  const renderShell = (children: React.ReactNode) => (
    <MemberShell
      active="app"
      title="Tirage"
      subtitle={TUNNEL_SUBTITLES[activeStep]}
      miraiStep={activeStep}
      atmosphere="flat"
      headerVariant="tirage"
      headerActions={
        <>
          <button
            type="button"
            onClick={() => openGuide(0)}
            className="glass-icon-btn mirai-touch-target text-[11px]"
            title="Guide"
          >
            ?
          </button>
          <button
            type="button"
            title="Réinitialiser le parcours"
            onClick={() => setConfirmReset(true)}
            className="glass-icon-btn mirai-touch-target text-xs"
          >
            ↺
          </button>
        </>
      }
    >
      {children}
      <OnboardingModal open={guideOpen} initialStep={guideStep} onClose={closeGuide} />
    </MemberShell>
  );

  if (!ready) {
    return renderShell(
      <p className="py-12 text-center text-sm text-kairos-muted">Chargement corpus local…</p>,
    );
  }

  return renderShell(
    <div
      className={`tunnel-shell transition-opacity duration-300 ${
        guideOpen ? "pointer-events-none opacity-35" : ""
      }`}
      aria-hidden={guideOpen}
    >
      <TunnelRail
        step={activeStep}
        onStep={goTunnelStep}
        showContext={showContextPicker}
        context={context}
        setContext={setContext}
      />

      <div className="tunnel-stage space-y-5">
        {confirmReset && (
          <ResetBanner onConfirm={handleResetAll} onCancel={() => setConfirmReset(false)} />
        )}

        {hexError && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-kairos-mutant/50 bg-kairos-mutant/10 p-3 text-sm text-kairos-mutant">
            <span>{hexError}</span>
            <button
              type="button"
              onClick={loadCorpus}
              className="shrink-0 rounded border border-kairos-mutant/60 px-2.5 py-1 text-xs font-medium hover:bg-kairos-mutant/20"
            >
              Réessayer
            </button>
          </div>
        )}

        {opError && (
          <p className="rounded-lg border border-kairos-mutant/50 bg-kairos-mutant/10 p-3 text-sm text-kairos-mutant">
            {opError}
          </p>
        )}

        <div key={phase} className="calm-fade space-y-5">
          {phase === "p1_natal" && (
            <NatalQuick
              onSubmit={async (b) => {
                const sig = computeNatalSignature({
                  year: b.year,
                  month: b.month,
                  day: b.day,
                  hour: b.hour,
                });
                setNatal(sig);
                await saveAppState({ natal: sig });
                setPhase("p1_constellation");
              }}
            />
          )}

          {phase === "p1_constellation" && natal && (
            <>
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <NatalSummary natal={natal} />
                </div>
                <div className="flex flex-col items-end gap-1">
                  <button
                    type="button"
                    onClick={() => setPhase("p1_natal")}
                    className="text-xs text-kairos-muted underline hover:text-kairos-text"
                  >
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => openGuide(2)}
                    className="text-[11px] text-kairos-yin underline"
                  >
                    ? Comment jouer
                  </button>
                </div>
              </div>
              <ConstellationBoard onComplete={(input) => handleConstellation(input, "p1_result")} />
            </>
          )}

          {phase === "p1_result" && reading && bundle && (
            <ResultView reading={reading} bundle={bundle} locked>
              <AiPremiumPanel
                aiPremium={entitlements.aiPremium}
                natal={natal}
                reading={reading}
                bundle={bundle}
              />
              <button
                type="button"
                className="mirai-btn-primary mirai-touch-target w-full py-3.5 text-sm"
                onClick={() => setPhase(entitlements.p2Unlocked ? "p2_dossier" : "paywall")}
              >
                {entitlements.p2Unlocked ? "Voir le dossier" : "Débloquer le profil fondamental"}
              </button>
            </ResultView>
          )}

          {phase === "paywall" && (
            <PaywallGate
              onUnlockProfile={async () => {
                const ent = normalizeEntitlements(await mockUnlockPaywall());
                setEntitlements(ent);
                setPhase("p2_quiz");
              }}
              onSubscribe={async () => {
                const ent = normalizeEntitlements(await mockActivateAiSubscription());
                setEntitlements(ent);
                setPhase("p2_quiz");
              }}
            />
          )}

          {phase === "p2_quiz" && natal && (
            <QuizFlow
              onDone={async (answers) => {
                const p = scoreQuiz(answers, natal);
                setProfile(p);
                await saveAppState({ profile: p });
                setPhase("p2_dossier");
              }}
            />
          )}

          {phase === "p2_dossier" && profile && (
            <DossierCard profile={profile} onOpenCockpit={() => setPhase("p3_cockpit")} />
          )}

          {phase === "p3_cockpit" && (
            <CockpitView
              entitlements={entitlements}
              weather={weather}
              natal={natal}
              profile={profile}
              reading={reading}
              bundle={bundle}
              metrics={metrics}
              onSelectTool={(nextPhase) => setPhase(nextPhase)}
            />
          )}

          {phase === "p3_tool_yarrow" && (
            <ToolWrapper onBack={() => setPhase("p3_cockpit")}>
              <YarrowCuts
                onComplete={(cuts) =>
                  runTool(async () => {
                    const intention = intentionKey(cuts.join(","), context);
                    const engine = await runReading(
                      { context, method: "yarrow_cuts", yarrowCuts: cuts, intention },
                      history,
                    );
                    await finishReading(engine, "yarrow");
                  })
                }
              />
            </ToolWrapper>
          )}

          {phase === "p3_tool_breath" && (
            <ToolWrapper onBack={() => setPhase("p3_cockpit")}>
              <BreathCapture
                onComplete={(cycles) =>
                  runTool(async () => {
                    const intention = intentionKey(
                      cycles
                        .map((c) => `${Math.round(c.inhaleMs)}:${Math.round(c.exhaleMs)}`)
                        .join(","),
                      context,
                    );
                    const engine = await runReading(
                      {
                        context,
                        method: "breath",
                        breathCycles: cycles,
                        fundamentalHexNumber: profile?.fundamentalHexNumber ?? null,
                        intention,
                      },
                      history,
                    );
                    await finishReading(engine, "breath");
                  })
                }
              />
            </ToolWrapper>
          )}

          {phase === "p3_tool_constellation" && (
            <ToolWrapper onBack={() => setPhase("p3_cockpit")}>
              <ConstellationBoard onComplete={(input) => handleConstellation(input, "result")} />
            </ToolWrapper>
          )}

          {phase === "result" && reading && bundle && (
            <ResultView reading={reading} bundle={bundle}>
              <button
                type="button"
                className="mirai-btn-ghost mirai-touch-target w-full py-3.5 text-sm"
                onClick={() => setPhase("p3_cockpit")}
              >
                Retour cockpit
              </button>
            </ResultView>
          )}
        </div>

        {loading && <p className="text-center text-sm text-kairos-muted lg:text-left">Calcul…</p>}

        <details className="mt-8 border-t border-kairos-line pt-4 text-[11px] text-kairos-muted">
          <summary className="mirai-touch-target cursor-pointer py-2 text-kairos-muted hover:text-kairos-text">
            Outils locaux
          </summary>
          <h2 className="sr-only">Outils locaux</h2>
          <RestartableFooter
            exportNotice={exportNotice}
            setExportNotice={setExportNotice}
            onRequestReset={() => setConfirmReset(true)}
          />
        </details>
      </div>
    </div>,
  );
}

function ResetBanner({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div
      className="mirai-card flex flex-wrap items-center justify-between gap-3 border-kairos-mutant/30 bg-kairos-mutant/10 p-4 text-sm"
      role="alert"
    >
      <span className="text-kairos-text">Réinitialiser toutes les données locales ?</span>
      <span className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="mirai-btn-primary mirai-touch-target bg-kairos-mutant px-4 py-2 text-xs shadow-none"
          onClick={onConfirm}
        >
          Confirmer reset DB
        </button>
        <button
          type="button"
          className="mirai-btn-ghost mirai-touch-target px-4 py-2 text-xs"
          onClick={onCancel}
        >
          Annuler
        </button>
      </span>
    </div>
  );
}

function ToolWrapper({ onBack, children }: { onBack: () => void; children: React.ReactNode }) {
  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="text-xs text-kairos-muted underline hover:text-kairos-text"
      >
        ← Retour cockpit
      </button>
      {children}
    </>
  );
}

function DossierCard({
  profile,
  onOpenCockpit,
}: {
  profile: FundamentalProfile;
  onOpenCockpit: () => void;
}) {
  return (
    <div className="mirai-card space-y-2 p-6 text-sm">
      <h2 className="calm-serif text-lg font-medium text-kairos-text">Dossier fondamental</h2>
      <p>Hex. structure : #{profile.fundamentalHexNumber}</p>
      <p>Nucléaire : #{profile.nuclearHexNumber}</p>
      <p>
        Trigrammes : {profile.trigramDominantInternal} (int.) /{" "}
        {profile.trigramDominantExternal} (ext.)
      </p>
      <p>
        Étage faible L{profile.weakFloorChronic} · Pilier L{profile.pillarFloor}
      </p>
      <p>ΔE : {profile.deltaPattern}</p>
      <button
        type="button"
        className="mirai-btn-primary mirai-touch-target mt-4 w-full py-3.5 text-sm"
        onClick={onOpenCockpit}
      >
        Ouvrir le cockpit
      </button>
    </div>
  );
}

function CockpitView({
  entitlements,
  weather,
  natal,
  profile,
  reading,
  bundle,
  metrics,
  onSelectTool,
}: {
  entitlements: { p2Unlocked: boolean; p3Subscribed: boolean; aiPremium: boolean };
  weather: StrategicWeather | null;
  natal: NatalSignature | null;
  profile: FundamentalProfile | null;
  reading: EngineReading | null;
  bundle: DiagnosticBundleDto | null;
  metrics: { date: string; yinPct: number }[];
  onSelectTool: (phase: "p3_tool_yarrow" | "p3_tool_breath" | "p3_tool_constellation") => void;
}) {
  return (
    <div className="space-y-4">
      <AiPremiumPanel
        aiPremium={entitlements.aiPremium}
        weather={weather}
        natal={natal}
        profile={profile}
        reading={reading}
        bundle={bundle}
      />

      {weather && (
        <div className="mirai-card space-y-2 p-5 text-sm">
          <div className="flex items-center justify-between">
            <span className="calm-kicker text-kairos-yang">Météo stratégique</span>
          </div>
          <p className="calm-serif text-lg leading-snug text-kairos-text">{weather.posture}</p>
          <p className="pt-1 text-[11px] text-kairos-muted">{weather.jieqi}</p>
        </div>
      )}

      <div className="space-y-2.5">
        <ToolBtn
          badge="A"
          label="Achillée — 49 tiges"
          sub="Coupes séquentielles déterministes"
          onClick={() => onSelectTool("p3_tool_yarrow")}
        />
        <ToolBtn
          badge="B"
          label="Souffle somatique"
          sub="Capture rythmique inspiration / expiration"
          onClick={() => onSelectTool("p3_tool_breath")}
        />
        <ToolBtn
          badge="C"
          label="Constellation 3 pions"
          sub="Projection spatiale immédiate"
          onClick={() => onSelectTool("p3_tool_constellation")}
        />
      </div>

      {metrics.length > 0 && (
        <div className="text-xs text-kairos-muted">
          Courbe Yin 30j :{" "}
          {metrics.map((m) => `${m.date.slice(5)}:${Math.round(m.yinPct)}%`).join(" · ")}
        </div>
      )}
    </div>
  );
}

function RestartableFooter({
  exportNotice,
  setExportNotice,
  onRequestReset,
}: {
  exportNotice: string | null;
  setExportNotice: (v: string | null) => void;
  onRequestReset: () => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        className="mirai-touch-target underline hover:text-kairos-text"
        onClick={() =>
          exportAllJson().then(async (j) => {
            await navigator.clipboard?.writeText(j);
            setExportNotice("JSON copié");
            setTimeout(() => setExportNotice(null), 2000);
          })
        }
      >
        {exportNotice ?? "Exporter JSON local"}
      </button>

      <button
        type="button"
        className="mirai-touch-target underline hover:text-kairos-mutant"
        onClick={onRequestReset}
      >
        Réinitialiser le parcours
      </button>
    </div>
  );
}

function ToolBtn({
  label,
  sub,
  badge,
  onClick,
}: {
  label: string;
  sub?: string;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mirai-card flex w-full items-center justify-between p-4 text-left transition-transform hover:-translate-y-px"
    >
      <div className="flex items-center gap-3.5">
        {badge && (
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5E6E3] text-xs font-semibold text-kairos-yang">
            {badge}
          </span>
        )}
        <div>
          <p className="text-sm font-medium text-kairos-text">{label}</p>
          {sub && <p className="text-[11px] text-kairos-muted">{sub}</p>}
        </div>
      </div>
      <span className="text-sm text-kairos-muted">→</span>
    </button>
  );
}

function ResultView({
  reading,
  bundle,
  children,
  locked,
}: {
  reading: EngineReading;
  bundle: DiagnosticBundleDto;
  children?: React.ReactNode;
  locked?: boolean;
}) {
  return (
    <div className="space-y-4">
      <ReadingResultSummary reading={reading} bundle={bundle} />
      <details className="mirai-card p-4">
        <summary className="cursor-pointer text-sm font-medium text-kairos-muted">
          Schéma des six étages
        </summary>
        <div className="mt-4">
          <SixFloorsMap reading={reading} />
        </div>
      </details>
      <details className="mirai-card p-4">
        <summary className="cursor-pointer text-sm font-medium text-kairos-muted">
          Répartition réceptive / active (Yin · Yang)
        </summary>
        <div className="mt-4">
          <YinYangGauge reading={reading} />
        </div>
      </details>
      <details className="mirai-card p-4">
        <summary className="cursor-pointer text-sm font-medium text-kairos-muted">
          Rapport de force (détail)
        </summary>
        <div className="mt-4">
          <ForceIndicator reading={reading} />
        </div>
      </details>
      <SynthesisBlocks synthesis={bundle} />
      {locked && (
        <p className="text-xs text-kairos-mutant">
          Profil fondamental verrouillé — débloque pour le différentiel Inné/Acquis complet.
        </p>
      )}
      {children}
    </div>
  );
}