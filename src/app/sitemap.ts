import type { MetadataRoute } from "next";
import { SITE } from "@/lib/content";
import { getRows, s } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/courses", "/ai-diploma", "/agency", "/orientation", "/about", "/contact", "/blog", "/policies", "/verify-certificate", "/apply"].map((p) => ({
    url: `${SITE.url}${p || "/"}`,
    lastModified: new Date(),
  }));

  let dynamicRoutes: { url: string; lastModified: Date }[] = [];
  try {
    const [progs, posts] = await Promise.all([
      getRows("SELECT slug FROM programs WHERE published = 1"),
      getRows("SELECT slug, updated_at FROM posts WHERE published = 1"),
    ]);
    dynamicRoutes = [
      ...progs.map((r) => ({ url: `${SITE.url}/courses/${s(r.slug)}`, lastModified: new Date() })),
      ...posts.map((r) => ({ url: `${SITE.url}/blog/${s(r.slug)}`, lastModified: new Date(Number(r.updated_at) || Date.now()) })),
    ];
  } catch { /* DB not seeded yet */ }

  return [...staticRoutes, ...dynamicRoutes];
}
