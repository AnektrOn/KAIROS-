"use client";

import type { DiagnosticBundleDto, ReadingNarrative } from "@kairos/yijing-contracts";

type Syn = ReadingNarrative | DiagnosticBundleDto;

const HIDDEN_BLOCK_IDS = new Set([
  "strategic_weather",
  "whereYouAre",
  "source_excerpt",
  "meihua_trajectory",
  "hidden_engine",
]);

export function SynthesisBlocks({ synthesis }: { synthesis: Syn }) {
  const extras =
    "blocks" in synthesis
      ? synthesis.blocks.filter((b) => !HIDDEN_BLOCK_IDS.has(b.id))
      : [];

  const source =
    "blocks" in synthesis
      ? synthesis.blocks.find((b) => b.id === "source_excerpt")
      : undefined;

  return (
    <section className="space-y-3">
      {extras.map((b) => (
        <div key={b.id} className="mirai-card p-4">
          <h3 className="text-sm font-medium text-kairos-yang">{b.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-kairos-text/90">{b.body}</p>
        </div>
      ))}

      {source && (
        <details className="mirai-card p-4">
          <summary className="cursor-pointer text-sm font-medium text-kairos-muted">
            {source.title}
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-kairos-muted italic">{source.body}</p>
        </details>
      )}

      <ul className="space-y-1 text-[11px] text-kairos-muted">
        {synthesis.disclaimers.map((d) => (
          <li key={d}>· {d}</li>
        ))}
      </ul>
    </section>
  );
}