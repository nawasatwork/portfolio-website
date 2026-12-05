/**
 * Public URL of the site. Set NEXT_PUBLIC_SITE_URL to the real domain when
 * deploying; it's used for absolute URLs in Open Graph tags, the sitemap,
 * robots.txt and JSON-LD.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
  .replace(/^﻿/, "") // a byte-order mark sneaks in when the value is piped from Windows PowerShell
  .trim()
  .replace(/\/$/, "");
