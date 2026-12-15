import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell step={1} as="main" className="kairos-page flex flex-col items-center justify-center text-center">
      <p className="calm-serif text-sm text-kairos-muted">404</p>
      <h1 className="calm-serif mt-2 text-2xl text-kairos-text md:text-3xl">Page introuvable</h1>
      <p className="mt-3 max-w-md text-sm text-kairos-muted">
        Ce chemin n&apos;existe pas. Retournez à l&apos;accueil ou ouvrez l&apos;application.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="calm-btn-primary px-6 py-3 text-sm">
          Accueil
        </Link>
        <Link href="/app" className="calm-btn-ghost px-6 py-3 text-sm">
          Application
        </Link>
      </div>
    </SiteShell>
  );
}