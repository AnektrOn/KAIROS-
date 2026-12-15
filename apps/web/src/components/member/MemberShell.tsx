"use client";

import { usePathname } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { MemberGlassTabBar } from "./MemberGlassTabBar";
import { MemberHeader } from "./MemberHeader";
import { MemberSidebar } from "./MemberSidebar";
import { tabFromPath, type MemberTabId } from "./member-nav";

export function MemberShell({
  active,
  title,
  subtitle,
  onRefresh,
  headerActions,
  children,
  miraiStep = 1,
  atmosphere = "flat",
  mainClassName = "",
  headerVariant = "default",
}: {
  active?: MemberTabId;
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  /** Profondeur MIRAI (cercle / barres / sceau) synchronisée au tunnel /app */
  miraiStep?: 1 | 2 | 3;
  atmosphere?: "hero" | "flat";
  mainClassName?: string;
  headerVariant?: "default" | "tirage";
}) {
  const pathname = usePathname();
  const tab = active ?? tabFromPath(pathname ?? "");

  const shellClass = [
    "relative flex min-h-dvh flex-col",
    atmosphere === "hero" ? "mirai-member-hero" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <SiteShell step={miraiStep} atmosphere={atmosphere} as="div" className={shellClass}>
      <div className="relative z-10 flex min-h-0 flex-1">
        <MemberSidebar active={tab} />
        <div className="flex min-w-0 flex-1 flex-col">
          <MemberHeader
            title={title}
            subtitle={subtitle}
            onRefresh={onRefresh}
            actions={headerActions}
            showAppShortcut={tab !== "app"}
            variant={headerVariant}
          />
          <main className={`kairos-member-main ${mainClassName}`.trim()}>{children}</main>
        </div>
      </div>
      <MemberGlassTabBar active={tab} />
    </SiteShell>
  );
}