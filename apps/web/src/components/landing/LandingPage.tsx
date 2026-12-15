import Link from "next/link";
import { MiraiDepthLayer } from "@/components/MiraiMotif";
import { LandingNav } from "./LandingNav";
import { LandingFAQ } from "./LandingFAQ";
import { FEATURES, PRICING, LANDING_FAQ, PAIN_POINTS } from "./landing-data";

function faqSchema() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: LANDING_FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });
}

function orgSchema() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "KAIROS",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web",
    description:
      "Quand une décision importante bloque : miroir Yi Jing et BaZi locaux, interprétation IA optionnelle avec Kairos+.",
    offers: [
      { "@type": "Offer", price: "0", priceCurrency: "EUR", name: "Gratuit" },
      { "@type": "Offer", price: "14", priceCurrency: "EUR", name: "Kairos+", billingDuration: "P1M" },
    ],
  });
}

export function LandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: orgSchema() }} />
      <MiraiDepthLayer step={1} atmosphere="hero" />
      <LandingBody />
    </>
  );
}

function LandingBody() {
  return (
    <div className="relative z-10 min-h-dvh">
      <LandingNav />

      <article className="mx-auto max-w-6xl">
        <HeroSection />
        <ProblemSection />
        <TldrSection />
        <FeaturesSection />
        <PricingSection />
        <TrustSection />
        <LandingFAQ schemaJson={faqSchema()} />
        <CtaSection />
        <LandingFooter />
      </article>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="px-4 pb-16 pt-8 md:px-8 md:pb-24 md:pt-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12 lg:pb-32 lg:pt-16">
      <div className="lg:col-span-6 lg:text-left">
        <HeroEyebrow />
        <h1 className="calm-serif mt-5 text-4xl font-medium leading-[1.08] tracking-tight text-kairos-text md:text-5xl lg:text-6xl">
          Une décision vous attend
          <span className="block text-kairos-yang">et tout reste flou.</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-kairos-muted md:text-lg">
          Vous retournez la question sans fin. Les avis se contredisent. Attendre coûte de
          l&apos;énergie ; foncer sans carte coûte du regret.{" "}
          <span className="text-kairos-text">
            KAIROS pose un miroir structuré — Yi Jing et BaZi calculés sur votre appareil — pour
            voir où ça coince avant d&apos;agir.
          </span>
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-start">
          <Link
            href="/signup"
            className="calm-btn-primary group inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm"
          >
            Sortir de la boucle — gratuit
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-px">
              ↗
            </span>
          </Link>
          <Link href="/subscribe" className="calm-btn-ghost px-8 py-3.5 text-sm text-center">
            Découvrir Kairos+
          </Link>
        </div>
        <p className="mt-4 text-[11px] text-kairos-muted">
          Sans carte bancaire · Tirages locaux ·{" "}
          <Link href="/app" className="underline hover:text-kairos-text">
            Ouvrir l&apos;app
          </Link>
        </p>
      </div>

      <div className="relative mt-12 hidden md:block lg:col-span-6 lg:mt-0">
        <HeroVisual />
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="bezel-shell mx-auto max-w-md rounded-[2rem] p-2 lg:max-w-none">
      <div className="bezel-inner space-y-4 rounded-[calc(2rem-0.5rem)] p-6 md:p-8">
        <p className="calm-kicker text-kairos-yang">Avant / après</p>
        <p className="calm-serif text-2xl text-kairos-text">De la brume à la carte</p>
        <p className="text-sm text-kairos-muted">
          Posture nommée, point de levier visible, prochaines pistes — pas une réponse imposée par
          un oracle.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div className="calm-card-inset p-3 text-xs">
            <span className="text-kairos-muted">Hexagramme</span>
            <p className="calm-serif mt-1 text-lg">#14</p>
          </div>
          <div className="calm-card-inset p-3 text-xs">
            <span className="text-kairos-muted">Yang</span>
            <p className="mt-1 font-medium text-kairos-yang">68 %</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroEyebrow() {
  return (
    <p className="calm-kicker inline-flex rounded-full border border-kairos-glass bg-[#FCFBF8]/88 px-4 py-1.5 shadow-sm backdrop-blur-md">
      Quand la décision bloque
    </p>
  );
}

function ProblemSection() {
  return (
    <section
      id="probleme"
      className="scroll-mt-28 px-4 pb-12 pt-4 md:px-8 lg:px-12 lg:pb-20"
      aria-labelledby="problem-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="calm-kicker text-kairos-yang">Le problème</p>
        <h2
          id="problem-heading"
          className="calm-serif mt-2 max-w-3xl text-3xl font-medium text-kairos-text md:text-4xl"
        >
          Ce n&apos;est pas l&apos;indécision qui épuise — c&apos;est l&apos;absence de carte.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-kairos-muted md:text-base">
          KAIROS ne remplace pas votre jugement. Il réduit le brouillard : structure locale,
          vocabulaire clair, zéro spectacle mystique.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
          {PAIN_POINTS.map((p) => (
            <div key={p.title} className="bezel-shell rounded-[1.25rem] p-1.5">
              <div className="bezel-inner h-full rounded-[calc(1.25rem-0.375rem)] p-5 md:p-6">
                <h3 className="calm-serif text-lg text-kairos-text">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-kairos-muted">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TldrSection() {
  return (
    <section className="px-4 md:px-8 lg:px-12">
      <blockquote className="bezel-shell mx-auto max-w-4xl rounded-[1.5rem] p-1.5">
        <p className="bezel-inner calm-serif rounded-[calc(1.5rem-0.375rem)] px-6 py-5 text-base leading-relaxed text-kairos-text md:px-10 md:py-6 md:text-lg">
          <strong className="font-medium">En bref :</strong> si une décision importante vous
          obsède, KAIROS calcule sur votre appareil un ancrage BaZi et un tirage Yi Jing structuré.
          Vous voyez votre posture et le point de bascule — puis, avec Kairos+, une interprétation
          IA quotidienne et des réponses à vos enjeux court et long terme.
        </p>
      </blockquote>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="fonctionnalites" className="scroll-mt-28 px-4 py-20 md:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <p className="calm-kicker text-kairos-yang">La solution</p>
        <h2 className="calm-serif mt-2 max-w-2xl text-3xl font-medium text-kairos-text md:text-4xl">
          Chaque étape répond à un blocage précis
        </h2>
        <p className="mt-3 max-w-xl text-sm text-kairos-muted md:text-base">
          Pas une baguette magique — une progression : repères, situation, langage (option IA).
        </p>
        <div className="mt-12 grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-12 lg:gap-6">
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} f={f} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  f,
  i,
}: {
  f: (typeof FEATURES)[number];
  i: number;
}) {
  const span =
    i === 0
      ? "lg:col-span-7 lg:row-span-2"
      : i === 1
        ? "lg:col-span-5"
        : i === 2
          ? "lg:col-span-5"
          : "lg:col-span-7";
  return (
    <div
      className={`bezel-shell rounded-[1.75rem] p-1.5 transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 ${span} ${"highlight" in f && f.highlight ? "ring-1 ring-kairos-yang/20" : ""}`}
    >
      <div className="bezel-inner flex h-full flex-col rounded-[calc(1.75rem-0.375rem)] p-6 md:p-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5E6E3] text-sm font-semibold text-kairos-yang">
          {f.badge}
        </span>
        <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-kairos-yang/90">
          {f.pain}
        </p>
        <h3 className="calm-serif mt-1 text-xl text-kairos-text md:text-2xl">{f.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-kairos-muted md:text-base">
          {f.body}
        </p>
      </div>
    </div>
  );
}

function PricingSection() {
  return (
    <section id="tarifs" className="scroll-mt-28 bg-[#F2EEE6]/40 px-4 py-20 md:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-6xl text-center">
        <p className="calm-kicker text-kairos-yang">Tarifs</p>
        <h2 className="calm-serif mt-2 text-3xl font-medium text-kairos-text md:text-4xl">
          Testez sans payer quand une décision bloque
        </h2>
      </div>
      <p className="mx-auto mt-4 max-w-lg text-center text-sm text-kairos-muted">
        Comparez{" "}
        <Link href="/signup" className="text-kairos-yang underline">
          l&apos;inscription gratuite
        </Link>{" "}
        et l&apos;
        <Link href="/subscribe" className="text-kairos-yang underline">
          abonnement Kairos+
        </Link>
        .
      </p>
      <span className="sr-only">{PRICING.map((p) => p.name).join(", ")}</span>
      <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2 lg:max-w-5xl lg:gap-8">
        {PRICING.map((plan) => (
          <div
            key={plan.id}
            className={`bezel-shell rounded-[2rem] p-2 ${plan.highlighted ? "ring-2 ring-kairos-yang/30" : ""}`}
          >
            <div className="bezel-inner flex h-full flex-col rounded-[calc(2rem-0.5rem)] p-6 md:p-8">
              <p className="calm-kicker">{plan.name}</p>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="calm-serif text-4xl font-medium">{plan.price}</span>
                <span className="text-sm text-kairos-muted">{plan.period}</span>
              </div>
              <p className="mt-3 text-sm text-kairos-muted">{plan.description}</p>
              <ul className="mt-6 flex-1 space-y-2 text-sm text-kairos-text">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex gap-2">
                    <span className="text-kairos-yang">✓</span>
                    {feat}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`mt-8 inline-flex justify-center py-3.5 text-sm ${plan.highlighted ? "calm-btn-primary" : "calm-btn-ghost"}`}
              >
                {plan.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TrustSection() {
  return (
    <section className="px-4 py-16 md:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2 lg:items-center">
        <blockquote className="calm-serif text-2xl leading-snug text-kairos-text md:text-3xl">
          « Je tournais en rond depuis des semaines. Là, j&apos;ai enfin un nom pour ce qui
          bloquait — et une posture à tenir sans me mentir. »
        </blockquote>
        <TrustAside />
      </div>
    </section>
  );
}

function TrustAside() {
  return (
    <aside className="bezel-shell rounded-[1.5rem] p-1.5">
      <div className="bezel-inner space-y-3 rounded-[calc(1.5rem-0.375rem)] p-6 text-sm text-kairos-muted">
        <p className="calm-kicker text-kairos-yin">E-E-A-T</p>
        <p>
          KAIROS s&apos;appuie sur des méthodes documentées (Yi Jing, calendrier BaZi) et un moteur
          open et auditable côté client — pas sur des prédictions opaques.
        </p>
        <p>
          L&apos;interprétation IA est optionnelle, clairement signalée, et ne remplace pas votre
          jugement.
        </p>
        <Link href="/signup" className="inline-block text-kairos-yang underline">
          Créer un compte gratuit →
        </Link>
      </div>
    </aside>
  );
}

function CtaSection() {
  return (
    <section className="px-4 py-20 md:px-8 lg:px-12 lg:py-28">
      <div className="bezel-shell mx-auto max-w-4xl rounded-[2rem] p-2 text-center">
        <div className="bezel-inner rounded-[calc(2rem-0.5rem)] px-6 py-12 md:px-16 md:py-16">
          <h2 className="calm-serif text-3xl font-medium text-kairos-text md:text-4xl">
            La décision n&apos;attendra pas que la tête se calme toute seule
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm text-kairos-muted md:text-base">
            Posez la situation une fois. Compte gratuit, miroir local. Kairos+ si vous voulez un fil
            IA chaque jour sur vos enjeux.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="calm-btn-primary px-10 py-3.5 text-sm">
              Commencer gratuitement
            </Link>
            <Link href="/subscribe" className="calm-btn-ghost px-10 py-3.5 text-sm">
              Voir l&apos;abonnement
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function LandingFooter() {
  return (
    <footer className="border-t border-black/8 px-4 py-12 md:px-8 lg:px-12">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="calm-serif text-lg text-kairos-text">Kairos</p>
          <p className="mt-2 text-xs leading-relaxed text-kairos-muted">
            Clarté décisionnelle — Yi Jing déterministe, interprétation IA avec Kairos+.
          </p>
        </div>
        <div>
          <p className="calm-kicker mb-3">Produit</p>
          <ul className="space-y-2 text-sm text-kairos-muted">
            <li>
              <a href="#fonctionnalites" className="hover:text-kairos-text">
                Fonctionnalités
              </a>
            </li>
            <li>
              <a href="#tarifs" className="hover:text-kairos-text">
                Tarifs
              </a>
            </li>
            <li>
              <Link href="/app" className="hover:text-kairos-text">
                Application
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="calm-kicker mb-3">Compte</p>
          <ul className="space-y-2 text-sm text-kairos-muted">
            <li>
              <Link href="/signup" className="hover:text-kairos-text">
                Inscription gratuite
              </Link>
            </li>
            <li>
              <Link href="/subscribe" className="hover:text-kairos-text">
                Abonnement Kairos+
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="calm-kicker mb-3">Confiance</p>
          <ul className="space-y-2 text-sm text-kairos-muted">
            <li>
              <a href="#faq" className="hover:text-kairos-text">
                FAQ
              </a>
            </li>
            <li>Données locales (IndexedDB)</li>
            <li>Pas de voyance — miroir stratégique</li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl text-center text-[11px] text-kairos-muted">
        © {new Date().getFullYear()} KAIROS · Tirages calculés sur votre appareil
      </p>
    </footer>
  );
}