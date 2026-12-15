"use client";

import Link from "next/link";

export function MiraiAppChrome({
  actions,
}: {
  actions?: React.ReactNode;
}) {
  return (
    <nav
      className="mb-4 flex items-center justify-between gap-3 border-b border-kairos-line pb-3"
      aria-label="Navigation"
      data-slot="mirai-app-chrome"
    >
      <Link
        href="/member"
        className="calm-serif text-lg font-medium text-kairos-text hover:text-kairos-yang"
      >
        Kairos
      </Link>
      <div className="flex shrink-0 items-center gap-2">
        <Link
          href="/history"
          className="mirai-btn-ghost mirai-touch-target px-3 py-1.5 text-xs"
        >
          Journal
        </Link>
        <Link
          href="/member"
          className="mirai-btn-ghost mirai-touch-target hidden px-3 py-1.5 text-xs sm:inline-flex"
        >
          Espace
        </Link>
        {actions}
      </div>
    </nav>
  );
}