"use client";

export type MiraiVariant = "circle" | "bars" | "rect";
export type MiraiAtmosphere = "hero" | "flat";

const STEP_TITLES: Record<1 | 2 | 3, string> = {
  1: "Clarté intérieure",
  2: "Équilibre & axe",
  3: "Présence attentive",
};

/** Calque fixe z-0 : grain washi + lavis encre + géométrie vermillon par étape. */
export function MiraiDepthLayer({
  step = 1,
  atmosphere = "hero",
}: {
  step?: 1 | 2 | 3;
  atmosphere?: MiraiAtmosphere;
}) {
  return (
    <>
      <div className="washi-grain" aria-hidden />
      {atmosphere === "flat" && (
        <div className="depth-layer depth-layer--flat" aria-hidden />
      )}
      {atmosphere === "hero" && (
        <div className="depth-layer" aria-hidden>
          <div className="depth-canvas">
            <p className="mirai-calligraphy" aria-hidden>
              易經 · 決斷之鏡
            </p>
            <svg
              viewBox="0 0 200 200"
              className="pointer-events-none absolute -left-16 bottom-16 size-80 opacity-[0.07] mix-blend-multiply"
              aria-hidden
            >
              <path
                d="M35,150 C20,100 65,30 115,40 C165,50 180,115 145,155 C110,190 50,195 35,150 Z"
                fill="none"
                stroke="#1C1A17"
                strokeWidth="1.2"
              />
              <path
                d="M48,140 C38,100 72,45 112,52 C152,60 162,110 135,145"
                fill="none"
                stroke="#1C1A17"
                strokeWidth="0.8"
              />
            </svg>
            <svg viewBox="0 0 400 520" className="ink-wash-backdrop">
              <defs>
                <pattern
                  id="miraiAtmHatch"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(-35)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="6"
                    stroke="#1E1D1B"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>
              <path
                d="M200 20 C140 95, 70 150, 55 245 C40 340, 110 410, 175 485 C235 420, 325 355, 345 255 C365 155, 265 90, 200 20 Z"
                fill="url(#miraiAtmHatch)"
              />
              <path
                d="M110 110 Q200 240 290 120 M80 260 Q200 340 320 250 M130 390 Q200 440 270 380"
                fill="none"
                stroke="#1E1D1B"
                strokeWidth="0.9"
              />
            </svg>
            {step === 1 && <div className="mirai-depth-circle" />}
            {step === 2 && (
              <div className="mirai-depth-bars">
                <span />
                <span />
              </div>
            )}
            {step === 3 && <div className="mirai-depth-rect" />}
          </div>
        </div>
      )}
    </>
  );
}

/** En-tête éditorial aérien — une seule hiérarchie par écran tunnel. */
export function MiraiEditorialHeader({ step }: { step: 1 | 2 | 3 }) {
  return (
    <header className="mb-6 flex items-start justify-between gap-3" data-slot="mirai-editorial">
      <div className="min-w-0 flex-1 space-y-2 pt-1">
        <p className="calm-kicker">Étape {step} / 3</p>
        <h1 className="calm-serif text-2xl font-medium leading-snug tracking-[-0.01em] text-kairos-text">
          {STEP_TITLES[step]}
        </h1>
      </div>
      <p
        className="calm-kicker shrink-0 pt-1 text-[9px] opacity-70"
        style={{ writingMode: "vertical-rl" }}
        aria-hidden
      >
        易經 · 決斷之鏡
      </p>
    </header>
  );
}