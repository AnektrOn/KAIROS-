"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { getAccount } from "@/lib/account";
import { loadAppState, mockActivateAiSubscription } from "@/lib/db";
import { normalizeEntitlements } from "@/lib/account";

const FEATURES = [
  "Interprétation IA quotidienne (cohérente avec votre BaZi et météo)",
  "Posez une question — réponse court terme (7–30 jours)",
  "Même question — lecture long terme (3–12 mois)",
  "Profil fondamental (24 questions) + cockpit complet",
];

export default function SubscribePage() {
  const router = useRouter();
  const [hasAccount, setHasAccount] = useState(false);
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      const acc = await getAccount();
      setHasAccount(!!acc);
      const st = await loadAppState();
      setActive(normalizeEntitlements(st.entitlements).aiPremium);
    })();
  }, []);

  const activate = async () => {
    setLoading(true);
    try {
      await mockActivateAiSubscription();
      setActive(true);
      router.push("/member/plus");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteShell step={2} as="main" className="kairos-page-auth">
      <Link href="/" className="text-sm text-kairos-muted hover:text-kairos-yang">
        ← Accueil
      </Link>

      <div className="mt-8 lg:mt-10 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 xl:gap-x-16">
        <div className="space-y-4 lg:col-span-5">
          <p className="calm-kicker text-kairos-yang">Kairos+</p>
          <h1 className="calm-serif text-3xl font-medium text-kairos-text md:text-4xl">
            Interprétation IA
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-kairos-muted md:text-base">
            Le moteur Yi Jing reste local. L&apos;abonnement active uniquement la couche de
            langage sur vos tirages et enjeux.
          </p>
          <div className="calm-card-inset hidden p-5 text-xs leading-relaxed text-kairos-muted md:block">
            <p className="font-medium text-kairos-text">Sans abonnement (gratuit)</p>
            <p className="mt-1">
              Ancrage BaZi, constellation, synthèse narrative déterministe — toujours hors ligne.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6 lg:col-span-7 lg:mt-0">
          <div className="calm-card space-y-4 p-6 md:p-8">
            <div className="flex items-baseline gap-2">
              <span className="calm-serif text-4xl font-medium text-kairos-text md:text-5xl">
                14 €
              </span>
              <span className="text-sm text-kairos-muted">/ mois</span>
            </div>
            <ul className="grid gap-2 text-sm text-kairos-muted md:grid-cols-1">
              {FEATURES.map((f) => (
                <li key={f}>— {f}</li>
              ))}
            </ul>
          </div>

          {!hasAccount && (
            <p className="calm-card-inset p-4 text-center text-sm text-kairos-muted lg:text-left">
            <Link href="/signup?next=/subscribe" className="font-medium text-kairos-yang underline">
              Entrez la clé dev
            </Link>
            , puis revenez ici (ou utilisez l&apos;app sans clé).
            </p>
          )}

          {active ? (
            <div className="calm-card-inset space-y-3 p-5 text-center text-sm lg:text-left">
              <p className="font-medium text-kairos-yin">Abonnement actif sur cet appareil</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/member/plus"
                  className="calm-btn-primary inline-flex flex-1 justify-center py-3"
                >
                  Espace Kairos+
                </Link>
                <Link
                  href="/app"
                  className="calm-btn-ghost inline-flex flex-1 justify-center py-3"
                >
                  Ouvrir l&apos;app
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                disabled={!hasAccount || loading}
                onClick={() => void activate()}
                className="calm-btn-primary w-full py-3.5 text-sm disabled:opacity-50"
              >
                {loading ? "Activation…" : "S'abonner (démo locale)"}
              </button>
              <p className="text-center text-[11px] text-kairos-muted lg:text-left">
                Paiement Stripe à brancher — voir{" "}
                <code className="text-[10px]">docs/STRIPE-SPIKE.md</code>. Ce bouton simule
                l&apos;abonnement en développement.
              </p>
            </div>
          )}

          <div className="calm-card p-5 text-xs leading-relaxed text-kairos-muted md:hidden">
            <p className="font-medium text-kairos-text">Sans abonnement (gratuit)</p>
            <p className="mt-1">
              Ancrage BaZi, constellation, synthèse narrative déterministe — toujours hors ligne.
            </p>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}