import Link from "next/link";

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 px-4 pt-4 md:px-8 lg:px-12">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-kairos-glass bg-[#FCFBF8]/85 px-4 py-2 shadow-[0_8px_32px_-8px_rgba(30,29,27,0.12)] backdrop-blur-md md:px-6"
        aria-label="Navigation principale"
      >
        <Link href="/" className="flex items-center gap-3">
          <span className="calm-kicker hidden text-kairos-muted sm:inline">Yi Jing</span>
          <span className="calm-serif text-lg font-medium text-kairos-text md:text-xl">
            Kairos
          </span>
        </Link>
        <div className="hidden items-center gap-6 text-sm text-kairos-muted md:flex">
          <a href="#probleme" className="transition-colors hover:text-kairos-text">
            Le problème
          </a>
          <a href="#fonctionnalites" className="transition-colors hover:text-kairos-text">
            Solution
          </a>
          <a href="#tarifs" className="transition-colors hover:text-kairos-text">
            Tarifs
          </a>
          <a href="#faq" className="transition-colors hover:text-kairos-text">
            FAQ
          </a>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/signup"
            className="calm-btn-ghost hidden px-4 py-2 text-xs sm:inline-flex"
          >
            Clé dev
          </Link>
          <Link href="/app" className="calm-btn-primary group inline-flex items-center gap-2 px-4 py-2.5 text-xs md:px-5 md:text-sm">
            <span>Commencer</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-[11px] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-px">
              ↗
            </span>
          </Link>
        </div>
      </nav>
    </header>
  );
}