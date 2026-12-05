import { siteUrl } from "@/lib/site";
import { getPostSummaries } from "@/lib/blog";

/** Served at /sitemap.xml: tells search engines which URLs exist. */
export default function sitemap() {
  const posts = getPostSummaries();
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/blog`, changeFrequency: "weekly", priority: 0.8, ...(posts[0] && { lastModified: posts[0].updated ?? posts[0].date }) },
    ...posts.map((p) => ({ url: `${siteUrl}/blog/${p.slug}`, lastModified: p.updated ?? p.date, changeFrequency: "yearly", priority: 0.7 })),
  ];
}
