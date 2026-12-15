"use client";

import { CONTEXTS } from "@kairos/yijing-ui-labels";
import type { ContextCategory } from "@kairos/yijing-contracts";

const STEP_LABELS: Record<1 | 2 | 3, string> = {
  1: "Ancrage",
  2: "Profil",
  3: "Cockpit",
};

export function TunnelRail({
  step,
  onStep,
  showContext,
  context,
  setContext,
}: {
  step: 1 | 2 | 3;
  onStep: (s: 1 | 2 | 3) => void;
  showContext: boolean;
  context: ContextCategory;
  setContext: (c: ContextCategory) => void;
}) {
  return (
    <aside className="tunnel-rail space-y-3" data-slot="tunnel-rail" aria-label="Parcours et contexte">
      <div className="lg:hidden">
        <nav className="mirai-segment-track" aria-label="Phases">
          {([1, 2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onStep(n)}
              aria-current={step === n ? "step" : undefined}
              className={`mirai-touch-target mirai-segment-tab ${
                step === n ? "mirai-segment-tab--active" : "mirai-segment-tab--idle"
              }`}
            >
              {n}. {STEP_LABELS[n]}
            </button>
          ))}
        </nav>
      </div>

      <div className="mirai-card hidden p-3 lg:block lg:p-4" data-slot="tunnel-stepper">
        <p className="calm-kicker mb-3">Parcours · {step}/3</p>
        <nav className="flex flex-col gap-1.5" aria-label="Phases">
          {([1, 2, 3] as const).map((n) => {
            const active = step === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => onStep(n)}
                aria-current={active ? "step" : undefined}
                className={`mirai-touch-target rounded-2xl px-3 py-2.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kairos-yang/50 ${
                  active
                    ? "bg-kairos-text text-[#FCFBF8] shadow-sm"
                    : "mirai-ink-fill text-kairos-muted hover:text-kairos-text"
                }`}
              >
                <span className="font-medium">{STEP_LABELS[n]}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {showContext && (
        <div className="space-y-2 lg:mirai-card lg:p-4" data-slot="tunnel-context">
          <p className="calm-kicker hidden lg:block">Contexte</p>
          <div
            className="flex gap-1.5 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch] lg:flex-col lg:overflow-visible lg:gap-2 lg:pb-0"
            role="radiogroup"
            aria-label="Type de consultation"
          >
            {CONTEXTS.map((c) => {
              const selected = context === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setContext(c.id)}
                  className={`mirai-touch-target shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kairos-yang/50 lg:w-full lg:rounded-2xl lg:px-4 lg:py-2.5 lg:text-xs ${
                    selected
                      ? "bg-kairos-text text-[#FCFBF8]"
                      : "border border-kairos-line bg-kairos-panel/80 text-kairos-muted lg:border-kairos-line lg:text-kairos-text"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}