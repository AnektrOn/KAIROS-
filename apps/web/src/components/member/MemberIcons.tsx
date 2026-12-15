export function IconHome({ active }: { active?: boolean }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <path
        d="M5 10.5 12 4l7 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5h-6v5H6.5A1.5 1.5 0 0 1 5 19v-8.5Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconCompass({ active }: { active?: boolean }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.75}
      aria-hidden
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v2M12 14.5v2M7.5 12h2M14.5 12h2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="2" fill={active ? "currentColor" : "none"} />
    </svg>
  );
}

export function IconJournal({ active }: { active?: boolean }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <path
        d="M6 4.5h9.5A2.5 2.5 0 0 1 18 7v13.5H7.5A1.5 1.5 0 0 1 6 19V4.5Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.15 : 0}
      />
      <path d="M6 4.5v15M9 8h6M9 11.5h4.5" strokeLinecap="round" />
    </svg>
  );
}

export function IconProfile({ active }: { active?: boolean }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
    >
      <circle cx="12" cy="8.5" r="3.25" />
      <path
        d="M5.5 19c0-3.5 2.9-5.5 6.5-5.5s6.5 2 6.5 5.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const TAB_ICONS = {
  home: IconHome,
  app: IconCompass,
  journal: IconJournal,
  profile: IconProfile,
} as const;