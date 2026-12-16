"use client";

import Link from "next/link";
import { KairosHeroSpecimen } from "./KairosHeroSpecimen";

/**
 * Full-bleed landing hero: scroll-scrubbed specimen branded for KAIROS,
 * then a short conversion strip before the rest of the page.
 */
export function LandingHero() {
  return (
    <div className="w-full">
      <KairosHeroSpecimen />

      <div className="border-b border-kairos-line bg-[#FCFBF8]/92 px-4 py-10 backdrop-blur-md md:px-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="calm-kicker text-kairos-yang">Une décision vous attend</p>
            <p className="calm-serif mt-2 max-w-xl text-2xl text-kairos-text md:text-3xl">
              Sortir de la boucle — gratuit, sans carte.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/signup"
              className="calm-btn-primary group inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm"
            >
              Créer un compte
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-px">
                ↗
              </span>
            </Link>
            <Link href="/subscribe" className="calm-btn-ghost px-8 py-3.5 text-center text-sm">
              Découvrir Kairos+
            </Link>
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-6xl text-[10px] leading-relaxed text-kairos-muted">
          Dragon 3D :{" "}
          <a
            href="https://skfb.ly/oqzKo"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-kairos-text"
          >
            Chinese dragon
          </a>{" "}
          by MAXDESIGN-3D —{" "}
          <a
            href="http://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-kairos-text"
          >
            CC BY 4.0
          </a>
          .
        </p>
      </div>
    </div>
  );
}
