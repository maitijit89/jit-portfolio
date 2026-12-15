import type { MetadataRoute } from "next";
import { ARTICLES } from "@/data/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-02-15");

  const articleEntries: MetadataRoute.Sitemap = ARTICLES.map((article) => ({
    url: `https://jitmaiti.com/articles/${article.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: "https://jitmaiti.com/",
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: "https://jitmaiti.com/articles",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...articleEntries,
    {
      url: "https://jitmaiti.com/privacy",
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: "https://jitmaiti.com/terms",
      lastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];
}
