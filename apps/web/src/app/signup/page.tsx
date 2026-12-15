"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { loginWithDevKey } from "@/lib/devAuth";

function DevLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app";
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await loginWithDevKey(key);
      router.push(next.startsWith("/") ? next : "/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Accès refusé.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteShell step={1} as="main" className="kairos-page-auth">
      <Link href="/" className="text-sm text-kairos-muted hover:text-kairos-yang">
        ← Accueil
      </Link>

      <div className="mt-8 lg:mt-10 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 xl:gap-x-16">
        <div className="space-y-4 lg:col-span-5">
          <p className="calm-kicker">Local · Développement</p>
          <h1 className="calm-serif text-2xl font-medium text-kairos-text md:text-3xl lg:text-4xl">
            Accès membre
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-kairos-muted md:text-base">
            Une seule clé sur cet appareil. Pas d&apos;e-mail ni de serveur d&apos;auth — l&apos;app et
            le moteur Yi Jing restent accessibles même sans passer par ici.
          </p>
          <p className="text-xs text-kairos-muted">
            <Link href="/app" className="text-kairos-yang underline">
              Ouvrir l&apos;application directement
            </Link>
          </p>
        </div>

        <div className="mt-8 space-y-6 lg:col-span-7 lg:mt-0">
          <form onSubmit={submit} className="calm-card space-y-5 p-6 md:p-8">
            <div className="space-y-1.5">
              <label className="text-[11px] text-kairos-muted">Clé d&apos;accès</label>
              <input
                type="password"
                required
                autoComplete="off"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="calm-input w-full px-3.5 py-2.5 text-sm"
                placeholder="Clé locale"
              />
            </div>
            <p className="text-[11px] leading-relaxed text-kairos-muted">
              Crée le compte dev <code className="text-[10px]">dev@local.kairos</code> dans
              IndexedDB si besoin (espace membre, abo démo).
            </p>
            {error && <p className="text-sm text-kairos-yang">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="calm-btn-primary w-full py-3.5 text-sm disabled:opacity-60"
            >
              {loading ? "Connexion…" : "Entrer"}
            </button>
          </form>

          <button
            type="button"
            className="calm-btn-ghost w-full py-3 text-sm text-kairos-muted"
            onClick={() => {
              setKey("azertyuiop");
            }}
          >
            Remplir la clé dev par défaut
          </button>

          <div className="calm-card-inset p-4 text-center text-xs text-kairos-muted lg:text-left">
            Kairos+ (IA) :{" "}
            <Link href="/subscribe" className="font-medium text-kairos-yang underline">
              page abonnement
            </Link>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <main className="kairos-page flex items-center justify-center text-kairos-muted">
          Chargement…
        </main>
      }
    >
      <DevLoginForm />
    </Suspense>
  );
}