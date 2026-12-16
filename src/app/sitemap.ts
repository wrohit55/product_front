import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { listPosts } from "@/server/posts";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const posts = listPosts({ publishedOnly: true });
  const toDate = (s: string) => new Date(s.replace(" ", "T") + "Z");
  return [
    { url: `${SITE_URL}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/work`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: toDate(p.updated_at || p.published_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
