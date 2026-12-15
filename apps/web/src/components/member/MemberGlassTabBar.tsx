"use client";

import Link from "next/link";
import { MEMBER_TABS, type MemberTabId } from "./member-nav";
import { TAB_ICONS } from "./MemberIcons";

export function MemberGlassTabBar({ active }: { active: MemberTabId }) {
  return (
    <nav
      className="glass-tab-bar fixed inset-x-0 bottom-0 z-[60] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 lg:hidden"
      aria-label="Navigation membre"
    >
      <div className="glass-tab-bar-inner mx-auto flex max-w-lg items-stretch justify-around gap-1">
        {MEMBER_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id];
          const isActive = active === tab.id;
          const href = tab.href;
          return (
            <Link
              key={tab.id}
              href={href}
              className={`glass-tab-item flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 transition-colors ${
                isActive ? "glass-tab-item--active" : ""
              }`}
            >
              <Icon active={isActive} />
              <span className="text-[10px] font-medium tracking-wide">{tab.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}