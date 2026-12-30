import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { journalArticles } from "@/content/site-content";
import { getCategories, getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.baseUrl;
  const staticRoutes = [
    "",
    "/shop",
    "/collections",
    "/certificates",
    "/tools/pack-calculator",
    "/wholesale",
    "/journal",
    "/faq",
    "/about",
    "/contact",
    "/shipping",
    "/returns",
    "/privacy",
    "/terms",
    "/research-use",
  ].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));

  const categories = getCategories().map((c) => ({
    url: `${base}/collections/${c.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const products = getProducts().map((p) => ({
    url: `${base}/products/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const articles = journalArticles.map((a) => ({
    url: `${base}/journal/${a.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...staticRoutes, ...categories, ...products, ...articles];
}
