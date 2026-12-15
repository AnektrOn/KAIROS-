import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kairos.app";

export const metadata: Metadata = {
  title: "KAIROS — Décision floue ? Carte Yi Jing locale",
  description:
    "Une décision bloque et tout reste flou ? KAIROS pose un miroir structuré (BaZi + Yi Jing local). Gratuit pour commencer, Kairos+ pour l'IA quotidienne.",
  alternates: { canonical: siteUrl },
  openGraph: {
    title: "KAIROS — Clarté avant d'agir",
    description:
      "Yi Jing déterministe en local. Inscription gratuite, abonnement Kairos+ pour l'IA.",
    url: siteUrl,
    siteName: "KAIROS",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "KAIROS — Clarté décisionnelle",
    description: "BaZi & Yi Jing locaux · Kairos+ pour l'interprétation IA.",
  },
  robots: { index: true, follow: true },
};

export default function Home() {
  return <LandingPage />;
}