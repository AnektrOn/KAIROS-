"use client";

import { useState } from "react";
import { QUESTIONS_FR } from "@kairos/quiz-matrix";

export function QuizFlow({
  onDone,
}: {
  onDone: (answers: Record<string, string>) => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const q = QUESTIONS_FR[index];
  if (!q) {
    return null;
  }

  const pct = Math.round(((index + 1) / QUESTIONS_FR.length) * 100);
  const currentChoice = answers[q.id];

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-kairos-muted">
          <span>
            Question {index + 1} / {QUESTIONS_FR.length}
          </span>
          <span>{pct} %</span>
        </div>
        <div className="h-1 w-full overflow-hidden mirai-ink-fill">
          <div
            className="h-full bg-kairos-yang transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <h2 className="text-base leading-snug text-kairos-text">{q.prompt}</h2>
      <div className="space-y-2">
        {q.choices.map((c) => {
          const selected = currentChoice === c.id;
          return (
            <button
              key={c.id}
              type="button"
              className={`w-full border px-4 py-3 text-left text-sm transition-colors duration-200 ${
                selected
                  ? "border-kairos-yang bg-kairos-yang text-[#FCFBF8]"
                  : "mirai-card hover:border-kairos-yang/50"
              }`}
              onClick={() => {
                if (typeof navigator !== "undefined") navigator.vibrate?.(8);
                const next = { ...answers, [q.id]: c.id };
                setAnswers(next);
                if (index + 1 >= QUESTIONS_FR.length) {
                  onDone(next);
                } else {
                  setIndex(index + 1);
                }
              }}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {index > 0 && (
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="text-xs text-kairos-muted underline hover:text-kairos-text"
        >
          ← Question précédente
        </button>
      )}
    </div>
  );
}