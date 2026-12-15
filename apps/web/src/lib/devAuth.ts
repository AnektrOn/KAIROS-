"use client";

import type { KairosAccountDto } from "@kairos/yijing-contracts";
import { loadAppState, saveAppState } from "./db";

const DEV_EMAIL = "dev@local.kairos";

/** Clé locale par défaut — surcharge via NEXT_PUBLIC_KAIROS_DEV_PASSWORD */
export function getDevAccessKey(): string {
  return process.env.NEXT_PUBLIC_KAIROS_DEV_PASSWORD ?? "azertyuiop";
}

/** Connexion / création du compte dev unique sur cet appareil (sans réinitialiser les droits). */
export async function loginWithDevKey(key: string): Promise<KairosAccountDto> {
  const trimmed = key.trim();
  if (trimmed !== getDevAccessKey()) {
    throw new Error("Clé incorrecte.");
  }

  const state = await loadAppState();
  if (state.account) {
    return state.account;
  }

  const account: KairosAccountDto = {
    email: DEV_EMAIL,
    displayName: "Dev local",
    createdAt: new Date().toISOString(),
  };
  await saveAppState({ account });

  try {
    window.localStorage.setItem("kairos_account_email", account.email);
    window.localStorage.setItem("kairos_dev_session", "1");
  } catch {
    /* private mode */
  }

  return account;
}

export function isDevAccount(account: KairosAccountDto | null): boolean {
  return account?.email === DEV_EMAIL;
}