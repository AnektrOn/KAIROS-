"use client";

import type { KairosAccountDto } from "@kairos/yijing-contracts";
import { loadAppState, saveAppState } from "./db";

export async function getAccount(): Promise<KairosAccountDto | null> {
  const state = await loadAppState();
  return state.account ?? null;
}

export async function updateAccountDisplayName(
  displayName: string,
): Promise<KairosAccountDto> {
  const state = await loadAppState();
  if (!state.account) {
    throw new Error("Aucun compte sur cet appareil.");
  }
  const trimmed = displayName.trim();
  const account: KairosAccountDto = {
    ...state.account,
    displayName: trimmed || undefined,
  };
  await saveAppState({ account });
  return account;
}

export async function registerFreeAccount(input: {
  email: string;
  displayName?: string;
}): Promise<KairosAccountDto> {
  const account: KairosAccountDto = {
    email: input.email.trim().toLowerCase(),
    displayName: input.displayName?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  await saveAppState({
    account,
    entitlements: {
      p2Unlocked: false,
      p3Subscribed: false,
      aiPremium: false,
    },
  });
  try {
    window.localStorage.setItem("kairos_account_email", account.email);
  } catch {
    /* private mode */
  }
  return account;
}

export function normalizeEntitlements(
  ent: Awaited<ReturnType<typeof loadAppState>>["entitlements"],
) {
  return {
    p2Unlocked: ent.p2Unlocked,
    p3Subscribed: ent.p3Subscribed,
    aiPremium: ent.aiPremium ?? false,
    unlockedAt: ent.unlockedAt,
  };
}