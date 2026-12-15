"use client";

import { MiraiDepthLayer } from "@/components/MiraiMotif";

export function SiteShell({
  step,
  atmosphere = "hero",
  children,
  as = "div",
  className = "",
}: {
  step: 1 | 2 | 3;
  atmosphere?: "hero" | "flat";
  children: React.ReactNode;
  as?: "main" | "div";
  className?: string;
}) {
  const Tag = as;
  return (
    <>
      <MiraiDepthLayer step={step} atmosphere={atmosphere} />
      <Tag className={`relative z-10 ${className}`.trim()}>{children}</Tag>
    </>
  );
}