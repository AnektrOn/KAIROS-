import type { Metadata, Viewport } from "next";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "KAIROS",
  description: "Clarté décisionnelle — Yi Jing déterministe",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "KAIROS" },
};

export const viewport: Viewport = {
  themeColor: "#F7F4EE",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased bg-kairos-bg text-kairos-text">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}