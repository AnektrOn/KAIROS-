"use client";

import { useState } from "react";
import { LANDING_FAQ } from "./landing-data";

export function LandingFAQ({ schemaJson }: { schemaJson: string }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-28 px-4 py-20 md:px-8 lg:px-12 lg:py-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schemaJson }}
      />
      <div className="mx-auto max-w-3xl">
        <p className="calm-kicker text-center text-kairos-yang">FAQ</p>
        <h2 className="calm-serif mt-2 text-center text-3xl font-medium text-kairos-text md:text-4xl">
          Questions fréquentes
        </h2>
        <div className="mt-10 space-y-3">
          {LANDING_FAQ.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className="bezel-shell rounded-[1.25rem] p-1.5 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
              >
                <div className="bezel-inner overflow-hidden rounded-[calc(1.25rem-0.375rem)]">
                  <button
                    type="button"
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span className="text-sm font-medium text-kairos-text md:text-base">
                      {item.q}
                    </span>
                    <span className="calm-serif text-xl text-kairos-yang">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <p className="border-t border-black/5 px-5 pb-4 pt-2 text-sm leading-relaxed text-kairos-muted">
                      {item.a}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}