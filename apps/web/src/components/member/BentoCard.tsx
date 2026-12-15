import type { ReactNode } from "react";

type Span =
  | "1x1"
  | "2x1"
  | "1x2"
  | "2x2"
  | "2x3"
  | "3x2"
  | "4x1"
  | "4x2"
  | "4x3";

const SPAN_CLASS: Record<Span, string> = {
  "1x1": "col-span-1 row-span-1 max-[479px]:col-span-1",
  "2x1": "col-span-1 min-[480px]:col-span-2 row-span-1",
  "1x2": "col-span-1 row-span-2",
  "2x2": "col-span-1 min-[480px]:col-span-2 row-span-2 min-h-[9.5rem]",
  "2x3": "col-span-1 min-[480px]:col-span-2 row-span-3 min-h-[12rem]",
  "3x2": "col-span-1 min-[480px]:col-span-2 lg:col-span-3 row-span-2 min-h-[10rem]",
  "4x1": "col-span-1 min-[480px]:col-span-2 lg:col-span-4 row-span-1",
  "4x2": "col-span-1 min-[480px]:col-span-2 lg:col-span-4 row-span-2 min-h-[9rem]",
  "4x3": "col-span-1 min-[480px]:col-span-2 lg:col-span-4 row-span-3 min-h-[14rem]",
};

export function BentoCard({
  span = "1x1",
  variant = "default",
  className = "",
  id,
  children,
}: {
  span?: Span;
  variant?: "default" | "accent" | "muted" | "yin";
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  const variantClass =
    variant === "accent"
      ? "bento-card--accent"
      : variant === "muted"
        ? "bento-card--muted"
        : variant === "yin"
          ? "bento-card--yin"
          : "";

  return (
    <article
      id={id}
      className={`bento-card ${SPAN_CLASS[span]} ${variantClass} ${className}`.trim()}
    >
      {children}
    </article>
  );
}