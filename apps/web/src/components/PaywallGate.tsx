"use client";

import Link from "next/link";

export function PaywallGate({
  onUnlockProfile,
  onSubscribe,
}: {
  onUnlockProfile: () => void;
  onSubscribe: () => void;
}) {
  return (
    <div className="mirai-card space-y-5 p-6">
      <h2 className="calm-serif text-xl text-kairos-text">Profil fondamental</h2>
      <ul className="list-none space-y-2 text-sm text-kairos-muted">
        <li>— Hexagramme de structure &amp; moteur caché</li>
        <li>— Trigrammes intérieur / extérieur</li>
        <li>— Étage faible &amp; différentiel Inné / Acquis</li>
        <li>— Cockpit quotidien</li>
      </ul>

      <div className="mirai-card-inset space-y-3 p-4">
        <p className="calm-kicker text-kairos-yang">Recommandé</p>
        <p className="text-xs text-kairos-muted">
          Kairos+ inclut le profil, le cockpit et l&apos;interprétation IA (quotidien + questions
          court / long terme).
        </p>
        <Link
          href="/subscribe"
          className="mirai-btn-primary mirai-touch-target flex w-full justify-center py-3 text-sm"
        >
          Passer à l&apos;abonnement
        </Link>
        <button
          type="button"
          onClick={onSubscribe}
          className="w-full text-center text-[11px] text-kairos-muted underline"
        >
          Activer Kairos+ (démo locale)
        </button>
      </div>

      <button
        type="button"
        onClick={onUnlockProfile}
        className="mirai-btn-ghost mirai-touch-target w-full py-3 text-sm"
      >
        Débloquer le profil seul (démo)
      </button>
    </div>
  );
}