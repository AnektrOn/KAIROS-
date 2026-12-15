"use client";

import Link from "next/link";

export function MemberHeader({
  title,
  subtitle,
  onRefresh,
  actions,
  showAppShortcut = true,
  variant = "default",
}: {
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  actions?: React.ReactNode;
  showAppShortcut?: boolean;
  /** En-tête style maquette MIRAI (page Tirage) */
  variant?: "default" | "tirage";
}) {
  return (
    <header className="glass-header sticky top-0 z-40 shrink-0 border-b border-kairos-glass">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
        {variant === "tirage" ? (
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/member" className="mirai-display text-xs font-bold text-kairos-yang">
                KAIROS
              </Link>
              {subtitle && (
                <>
                  <span className="text-[10px] text-kairos-muted">·</span>
                  <span className="text-[11px] font-medium text-kairos-muted">{subtitle}</span>
                </>
              )}
            </div>
            <h1 className="calm-serif mt-0.5 text-2xl font-medium tracking-tight text-kairos-text">
              {title}
            </h1>
          </div>
        ) : (
          <>
            <div className="min-w-0 md:hidden">
              <Link href="/" className="calm-serif text-lg font-medium text-kairos-text">
                Kairos
              </Link>
            </div>
            <div className="min-w-0 flex-1 md:flex-none">
              <h1 className="calm-serif truncate text-lg font-medium text-kairos-text md:text-xl">
                {title}
              </h1>
              {subtitle && (
                <p className="truncate text-[11px] text-kairos-muted md:text-xs">{subtitle}</p>
              )}
            </div>
          </>
        )}
        <div className="flex shrink-0 items-center gap-2">
          {actions}
          <span className="hidden rounded-full border border-kairos-yin/20 bg-[#EEF2EE]/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-kairos-yin sm:inline">
            Gratuit
          </span>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="glass-icon-btn"
              title="Actualiser"
            >
              ↻
            </button>
          )}
          {showAppShortcut && (
            <Link href="/app" className="glass-icon-btn hidden sm:inline-flex" title="Tirage">
              ◈
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}