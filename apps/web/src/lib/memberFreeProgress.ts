import type { AppStateRow, ReadingRecord } from "@/lib/db";

export type TunnelMilestoneId =
  | "account"
  | "natal"
  | "constellation"
  | "fundamental_profile"
  | "first_reading";

export interface TunnelMilestone {
  id: TunnelMilestoneId;
  title: string;
  detail: string;
  status: "done" | "current" | "upcoming";
}

export interface FreeMemberSnapshot {
  milestones: TunnelMilestone[];
  resumeLabel: string;
  resumeStep: 1 | 2 | 3;
  readingsCount: number;
  checkInsDue: number;
  hasNatal: boolean;
  hasProfile: boolean;
  profileUnlocked: boolean;
  lastReadingTitle: string | null;
  lastReadingAt: string | null;
}

function milestoneStatus(
  done: boolean,
  isCurrent: boolean,
): "done" | "current" | "upcoming" {
  if (done) return "done";
  if (isCurrent) return "current";
  return "upcoming";
}

/** Progression parcours gratuit dérivée de l'état IndexedDB local. */
export function buildFreeMemberSnapshot(
  state: AppStateRow,
  readings: ReadingRecord[],
): FreeMemberSnapshot {
  const hasAccount = !!state.account;
  const hasNatal = !!state.natal;
  const profileUnlocked = state.entitlements.p2Unlocked;
  const hasProfile = !!state.profile;
  const readingsCount = readings.length;
  const hasFirstReading = readingsCount > 0;
  const constellationDone = profileUnlocked || hasProfile || hasFirstReading;

  const now = Date.now();
  const checkInsDue = readings.filter(
    (r) => r.checkInDue && new Date(r.checkInDue).getTime() <= now,
  ).length;

  const last = readings[0];
  const lastReadingTitle = last?.engine.primary.title ?? null;
  const lastReadingAt = last?.createdAt ?? null;

  const currentId: TunnelMilestoneId = !hasAccount
    ? "account"
    : !hasNatal
    ? "natal"
    : !constellationDone
      ? "constellation"
      : !hasProfile
        ? "fundamental_profile"
        : !hasFirstReading
          ? "first_reading"
          : "first_reading";

  const milestones: TunnelMilestone[] = [
    {
      id: "account",
      title: hasAccount ? "Compte créé" : "Compte (optionnel)",
      detail: hasAccount
        ? "Identité locale sur cet appareil"
        : "Clé locale sur /signup (optionnel)",
      status: milestoneStatus(hasAccount, currentId === "account"),
    },
    {
      id: "natal",
      title: "Ancrage BaZi",
      detail: "Date, lieu et signature temporelle",
      status: milestoneStatus(hasNatal, currentId === "natal"),
    },
    {
      id: "constellation",
      title: "Constellation & synthèse",
      detail: "Trois pions → hexagramme et lecture P1",
      status: milestoneStatus(constellationDone, currentId === "constellation"),
    },
    {
      id: "fundamental_profile",
      title: "Profil fondamental",
      detail: "Déblocage gratuit + questionnaire 24 points",
      status: milestoneStatus(hasProfile, currentId === "fundamental_profile"),
    },
    {
      id: "first_reading",
      title: "Cockpit & boucle J+3",
      detail: "Tirages au journal et retour à J+3",
      status: milestoneStatus(
        hasFirstReading,
        currentId === "first_reading" && !hasFirstReading,
      ),
    },
  ];

  let resumeLabel: string;
  let resumeStep: 1 | 2 | 3;

  if (!hasAccount) {
    resumeLabel = "Commencer le tunnel Yi Jing";
    resumeStep = 1;
  } else if (!hasNatal) {
    resumeLabel = "Commencer l'ancrage BaZi";
    resumeStep = 1;
  } else if (!constellationDone) {
    resumeLabel = "Poursuivre la constellation";
    resumeStep = 1;
  } else if (!hasProfile) {
    resumeLabel = profileUnlocked
      ? "Terminer le questionnaire profil"
      : "Débloquer le profil gratuit";
    resumeStep = profileUnlocked ? 2 : 1;
  } else if (!hasFirstReading) {
    resumeLabel = "Lancer votre premier tirage";
    resumeStep = 3;
  } else {
    resumeLabel = "Ouvrir le cockpit";
    resumeStep = 3;
  }

  return {
    milestones,
    resumeLabel,
    resumeStep,
    readingsCount,
    checkInsDue,
    hasNatal,
    hasProfile,
    profileUnlocked,
    lastReadingTitle,
    lastReadingAt,
  };
}