"use client";

import LycorisSpecimen, {
  type LycorisSpecimenProps,
} from "@/components/ui/lycoris-specimen";
import { HERO_COPY, HERO_NAV } from "./hero-specimen-copy";
import type { DragonKey } from "@/lib/dragonKeys";

export type KairosHeroSpecimenProps = {
  /** Live camera keys (studio). Defaults to dragonKeys.ts */
  keysOverride?: DragonKey[];
  keysTallOverride?: Partial<DragonKey>[];
  /** Pin the specimen to one scene (0..5). Null = normal scroll. */
  forceCoord?: number | null;
  forceTall?: boolean;
  onForceScene?: (scene: number) => void;
  /** Studio: drag patches the current scene pose. */
  onPosePatch?: (partial: Partial<DragonKey>) => void;
  /** Collapse scroll length when pinned (studio). */
  sceneScroll?: number;
  className?: string;
};

/** Same props / copy as the landing hero specimen — shared with `/dev/dragon`. */
export function kairosHeroSpecimenProps(
  extras: Partial<LycorisSpecimenProps> = {},
): LycorisSpecimenProps {
  const c = HERO_COPY;
  return {
    name: c.name,
    studio: c.studio,
    year: String(new Date().getFullYear()),
    description: c.description,
    specs: [...c.specs],
    tagline: c.tagline.map((t) => ({ ...t })),
    multilingual: c.multilingual,
    ligatureWord: c.ligatureWord,
    links: [...c.links],
    navLabels: [...HERO_NAV],
    coverEyebrow: c.coverEyebrow,
    coverAside: [...c.coverAside],
    coverWordMark: c.coverWordMark,
    coverCreditLabel: c.coverCredit,
    coverMeta: c.coverMeta.map((pair) => [...pair] as [string, string]),
    crownCaption: c.crownCaption,
    methodLeft: c.methodLeft.map((b) => ({ label: b.label, rows: [...b.rows] })),
    methodRight: c.methodRight.map((b) => ({ label: b.label, rows: [...b.rows] })),
    methodSubtitle: c.methodSubtitle,
    methodEmpty: c.methodEmpty,
    methodHint: c.methodHint,
    methodFooter: [...c.methodFooter],
    statementLines: [...c.statementLines],
    statementAside: c.statementAside,
    taglineHint: c.taglineHint,
    finaleTitle: c.finaleTitle,
    finalePairs: c.finalePairs.map((p) => ({ ...p })),
    finaleAside: c.finaleAside,
    fontFamily:
      '"ZCOOL XiaoWei", "Songti SC", "Noto Serif SC", "Iowan Old Style", Palatino, Georgia, serif',
    fontHref: "https://fonts.googleapis.com/css2?family=ZCOOL+XiaoWei&display=swap",
    ink: "#1e1d1b",
    bone: "#b6b095",
    crimson: "#c83e2b",
    height: "100svh",
    sceneScroll: 1.05,
    florets: 6,
    seed: 7,
    alive: false,
    modelSrc: "/models/chinese-dragon.glb",
    className: "w-full",
    ...extras,
  };
}

export function KairosHeroSpecimen({
  keysOverride,
  keysTallOverride,
  forceCoord = null,
  forceTall = false,
  onForceScene,
  onPosePatch,
  sceneScroll,
  className,
}: KairosHeroSpecimenProps) {
  return (
    <LycorisSpecimen
      {...kairosHeroSpecimenProps({
        className: className ?? "w-full",
        keysOverride,
        keysTallOverride,
        forceCoord,
        forceTall,
        onForceScene,
        onPosePatch,
        ...(sceneScroll != null ? { sceneScroll } : {}),
      })}
    />
  );
}
