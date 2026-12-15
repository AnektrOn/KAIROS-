"use client";

import Link from "next/link";
import { MEMBER_TABS, type MemberTabId } from "./member-nav";
import { TAB_ICONS } from "./MemberIcons";

export function MemberSidebar({ active }: { active: MemberTabId }) {
  return (
    <aside className="glass-sidebar hidden min-h-dvh w-[15.5rem] shrink-0 flex-col border-r border-kairos-glass lg:flex lg:w-[17rem]">
      <div className="flex h-[4.25rem] items-center gap-2 border-b border-black/5 px-5">
        <Link href="/" className="calm-serif text-lg font-medium text-kairos-text">
          Kairos
        </Link>
        <span className="rounded-full bg-[#EEF2EE] px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-kairos-yin">
          Membre
        </span>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Menu latéral">
        {MEMBER_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id];
          const isActive =
            active === tab.id || (tab.id === "home" && active === "home");
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-[#F5E6E3]/75 font-medium text-kairos-yang"
                  : "text-kairos-muted hover:bg-white/50 hover:text-kairos-text"
              }`}
            >
              <span className={isActive ? "text-kairos-yang" : ""}>
                <Icon active={isActive} />
              </span>
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-black/5 p-4 text-[11px] text-kairos-muted">
        <Link href="/" className="underline hover:text-kairos-text">
          Site public
        </Link>
        <span className="mx-2">·</span>
        <Link href="/subscribe" className="underline hover:text-kairos-text">
          Kairos+
        </Link>
      </div>
    </aside>
  );
}