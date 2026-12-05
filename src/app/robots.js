import { siteUrl } from "@/lib/site";

/** Served at /robots.txt: lets crawlers index the site, keeps them off the API. */
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
