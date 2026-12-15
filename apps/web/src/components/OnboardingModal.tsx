"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface OnboardingModalProps {
  open: boolean;
  initialStep?: number;
  onClose: () => void;
}

const TOTAL_STEPS = 4;

export function OnboardingModal({
  open,
  initialStep = 0,
  onClose,
}: OnboardingModalProps) {
  const [step, setStep] = useState(initialStep);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) setStep(initialStep);
  }, [open, initialStep]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const isLast = step === TOTAL_STEPS - 1;

  const dialog = (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-[#1E1D1B]/40 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kairos-onboarding-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="calm-fade mirai-card max-h-[min(85dvh,640px)] w-full max-w-md space-y-4 overflow-y-auto p-6 shadow-2xl [-webkit-overflow-scrolling:touch]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-kairos-yang">
            Guide · Étape {step + 1} / {TOTAL_STEPS}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="mirai-btn-ghost mirai-touch-target min-h-11 px-4 py-2 text-xs"
          >
            Passer
          </button>
        </div>

        <div className="flex gap-1.5" role="tablist" aria-label="Étapes du guide">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === step}
              aria-label={`Aller à l'étape ${i + 1}`}
              onClick={() => setStep(i)}
              className={`h-1.5 min-h-0 flex-1 rounded-full transition-colors ${
                i === step
                  ? "bg-kairos-yang"
                  : i < step
                    ? "bg-kairos-yin/70"
                    : "mirai-ink-fill"
              }`}
            />
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-3 text-sm leading-relaxed">
            <h2
              id="kairos-onboarding-title"
              className="calm-serif text-lg font-medium text-kairos-text"
            >
              Pas de la voyance — un miroir pour décider
            </h2>
            <p className="text-kairos-muted">
              KAIROS traduit une situation floue en{" "}
              <strong className="text-kairos-text">carte mathématique</strong> (Yi Jing + BaZi)
              pour voir où ça bloque et quel levier activer.
            </p>
            <div className="mirai-card-inset space-y-2 p-3.5 text-xs text-kairos-muted">
              <p>
                <span className="font-medium text-kairos-yang">100 % local :</span> calcul sur
                votre appareil.
              </p>
              <p>
                <span className="font-medium text-kairos-yin">Contexte :</span> Décision,
                Relationnel, Énergie ou Transition avant de commencer.
              </p>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3 text-sm leading-relaxed">
            <h2 id="kairos-onboarding-title" className="calm-serif text-lg font-medium text-kairos-text">
              1. Pourquoi ta date de naissance ?
            </h2>
            <p className="text-kairos-muted">
              Signature natale : <em>Maître du jour</em> et 4 piliers — référence fixe, pas
              horoscope.
            </p>
            <div className="mirai-card-inset space-y-1.5 p-3.5 text-xs text-kairos-muted">
              <p className="font-medium text-kairos-text">À quoi ça sert ?</p>
              <p>
                Savoir si le moment présent vous soutient, vous freine ou vous coûte de
                l&apos;énergie.
              </p>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3 text-sm leading-relaxed">
            <h2 id="kairos-onboarding-title" className="calm-serif text-lg font-medium text-kairos-text">
              2. Les 3 pions
            </h2>
            <p className="text-xs text-kairos-muted">
              Huit dynamiques sur le cercle — placez MOI, ENJEU et TENSION à l&apos;instinct.
            </p>
            <div className="mirai-card-inset flex items-center gap-4 p-3">
              <svg width="96" height="96" viewBox="0 0 96 96" className="shrink-0" aria-hidden>
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="var(--kairos-panel)"
                  stroke="var(--kairos-yin)"
                  strokeOpacity="0.4"
                />
                <circle cx="72" cy="48" r="6" fill="var(--kairos-yang)" />
                <circle cx="48" cy="20" r="6" fill="var(--kairos-yin)" />
                <circle cx="24" cy="56" r="6" fill="var(--kairos-mutant)" />
              </svg>
              <ul className="space-y-1.5 text-xs text-kairos-muted">
                <li>
                  <span className="font-semibold text-kairos-yang">MOI</span> — ressenti actuel
                </li>
                <li>
                  <span className="font-semibold text-kairos-yin">ENJEU</span> — ce à débloquer
                </li>
                <li>
                  <span className="font-semibold text-kairos-mutant">TENSION</span> — ce qui coince
                </li>
              </ul>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3 text-sm leading-relaxed">
            <h2 id="kairos-onboarding-title" className="calm-serif text-lg font-medium text-kairos-text">
              3. Étages &amp; cockpit
            </h2>
            <p className="text-xs text-kairos-muted">
              Profil fondamental (24 questions) puis cockpit quotidien : achillée, souffle,
              constellation.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="mirai-btn-ghost mirai-touch-target min-h-11 px-4 py-2.5 text-xs disabled:opacity-30"
          >
            ← Précédent
          </button>
          {!isLast ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
              className="mirai-btn-primary mirai-touch-target min-h-11 px-5 py-2.5 text-xs"
            >
              Suivant →
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="mirai-btn-primary mirai-touch-target min-h-11 px-5 py-2.5 text-xs"
            >
              Commencer
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(dialog, document.body);
}