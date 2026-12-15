"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { normalizeEntitlements } from "@/lib/account";
import { loadAppState } from "@/lib/db";

const PLUS_ITEMS = [
  {
    title: "Interprétation quotidienne",
    body: "Synthèse IA calée sur votre BaZi, la météo et le tirage du jour.",
  },
  {
    title: "Questions ciblées",
    body: "Horizon court (7–30 j) et long (3–12 mois) sur le même enjeu.",
  },
  {
    title: "Cockpit complet",
    body: "Profil fondamental, collision temporelle et panneau IA dans l'app.",
  },
];

function PlusSpace() {
  const router = useRouter();
  const [active, setActive] = useState<boolean | null>(null);

  useEffect(() => {
    void loadAppState().then((st) => {
      const ent = normalizeEntitlements(st.entitlements);
      setActive(ent.aiPremium);
    });
  }, []);

  if (active === null) {
    return (
      <main className="kairos-page flex items-center justify-center text-sm text-kairos-muted">
        Chargement…
      </main>
    );
  }

  if (!active) {
    return (
      <SiteShell step={2} as="main" className="kairos-page-auth">
        <div className="mx-auto max-w-lg space-y-6 text-center lg:max-w-2xl lg:text-left">
          <p className="calm-kicker text-kairos-yang">Kairos+</p>
          <h1 className="calm-serif text-2xl text-kairos-text md:text-3xl">
            Abonnement requis
          </h1>
          <p className="text-sm text-kairos-muted">
            Cet espace est réservé aux membres Kairos+. Activez l&apos;abonnement pour accéder aux
            outils IA et au suivi premium.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link href="/subscribe" className="calm-btn-primary px-6 py-3 text-sm">
              Voir l&apos;offre Kairos+
            </Link>
            <Link href="/member" className="calm-btn-ghost px-6 py-3 text-sm">
              Retour espace membre
            </Link>
          </div>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell step={2} as="main" className="kairos-page">
      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-10">
        <header className="mb-8 space-y-3 lg:col-span-4 lg:sticky lg:top-8">
          <Link href="/member" className="text-sm text-kairos-muted hover:text-kairos-yang">
            ← Espace membre
          </Link>
          <p className="calm-kicker text-kairos-yang">Kairos+ · Payant</p>
          <h1 className="calm-serif text-2xl font-medium text-kairos-text md:text-3xl">
            Votre couche IA
          </h1>
          <p className="text-sm text-kairos-muted">
            Abonnement actif sur cet appareil (démo locale). Le moteur Yi Jing ne quitte pas votre
            navigateur.
          </p>
          <button
            type="button"
            className="hidden text-left text-[11px] text-kairos-muted underline hover:text-kairos-text lg:inline"
            onClick={() => router.push("/subscribe")}
          >
            Gérer l&apos;abonnement (bientôt Stripe)
          </button>
        </header>

        <div className="space-y-6 lg:col-span-8">
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {PLUS_ITEMS.map((item) => (
              <li key={item.title} className="calm-card p-5 text-sm">
                <p className="font-medium text-kairos-text">{item.title}</p>
                <p className="mt-2 text-kairos-muted">{item.body}</p>
              </li>
            ))}
          </ul>

          <div className="calm-card-inset space-y-3 p-5 text-sm md:p-6">
            <p className="text-kairos-text">
              Ouvrez le <strong>cockpit</strong> dans l&apos;application pour lancer une
              interprétation IA sur votre tirage en cours.
            </p>
            <Link
              href="/app"
              className="calm-btn-primary inline-flex w-full justify-center py-3 sm:w-auto"
            >
              Aller au cockpit IA
            </Link>
          </div>

          <p className="text-[11px] text-kairos-muted">
            Facturation réelle : voir <code>docs/STRIPE-SPIKE.md</code>. Entitlements synchronisés
            via webhook à implémenter.
          </p>
        </div>
      </div>
    </SiteShell>
  );
}

export default function MemberPlusPage() {
  return <PlusSpace />;
}