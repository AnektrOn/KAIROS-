import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kairos.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: siteUrl, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/signup`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/subscribe`, lastModified, changeFrequency: "monthly", priority: 0.85 },
    { url: `${siteUrl}/app`, lastModified, changeFrequency: "weekly", priority: 0.8 },
  ];
}