export type MemberTabId = "home" | "app" | "journal" | "profile";

export const MEMBER_TABS: {
  id: MemberTabId;
  href: string;
  label: string;
  shortLabel: string;
}[] = [
  { id: "home", href: "/member", label: "Accueil", shortLabel: "Accueil" },
  { id: "app", href: "/app", label: "Tirage", shortLabel: "Tirage" },
  { id: "journal", href: "/history", label: "Journal", shortLabel: "Journal" },
  { id: "profile", href: "/member#compte", label: "Profil", shortLabel: "Profil" },
];

export function tabFromPath(pathname: string): MemberTabId {
  if (pathname.startsWith("/history")) return "journal";
  if (pathname.startsWith("/app")) return "app";
  if (pathname.startsWith("/member")) return "home";
  return "home";
}