import { getPostSummaries } from "@/lib/blog";
import { profile } from "@/data/portfolio";
import { siteUrl } from "@/lib/site";

/**
 * RSS FEED at /feed.xml
 * Lets people (and tools like Feedly, or LinkedIn/Zapier automations) follow
 * the blog. It only reads files synchronously, so with Cache Components
 * Next.js prerenders it at build time into a static file.
 */
const escapeXml = (s) =>
  String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);

/** RSS wants RFC-822 dates: "Fri, 04 Dec 2026 00:00:00 GMT". */
const rfc822 = (iso) => new Date(`${iso}T00:00:00Z`).toUTCString();

export function GET() {
  const posts = getPostSummaries();

  const items = posts
    .map((p) => {
      const url = `${siteUrl}/blog/${p.slug}`;
      return `
    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <description>${escapeXml(p.description)}</description>
${p.tags.map((t) => `      <category>${escapeXml(t)}</category>`).join("\n")}
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${profile.shortName}: Blog`)}</title>
    <link>${siteUrl}/blog</link>
    <description>${escapeXml(`Notes on AI, full-stack development and projects by ${profile.shortName}.`)}</description>
    <language>en</language>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />${
      posts[0] ? `\n    <lastBuildDate>${rfc822(posts[0].updated ?? posts[0].date)}</lastBuildDate>` : ""
    }${items}
  </channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
