import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

/**
 * BLOG CONTENT LAYER
 * ------------------
 * Every post is a Markdown file in /content/blog. The file name is the URL:
 *   content/blog/my-first-post.md  →  /blog/my-first-post
 *
 * The top of each file holds "frontmatter" (YAML between --- lines) with the
 * title, date, tags, etc.; gray-matter splits it from the Markdown body.
 *
 * Rules:
 * - Files starting with "_" (like _TEMPLATE.md) are ignored.
 * - `draft: true` posts show in `npm run dev` but never in a production build.
 *
 * These functions read the disk synchronously. They run on the server only
 * (at build time for the static pages), so the browser never sees `fs`.
 */
const POSTS_DIR = path.join(process.cwd(), "content", "blog");
const WORDS_PER_MINUTE = 220; // a typical adult reading speed
const SHOW_DRAFTS = process.env.NODE_ENV !== "production";

/** YAML turns `date: 2026-12-04` into a Date object; normalise to "YYYY-MM-DD". */
function toISODate(value, file, field) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new Error(`content/blog/${file}: "${field}" must be a date like 2026-12-04`);
  return date.toISOString().slice(0, 10);
}

function parsePost(file) {
  const slug = file.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  const { data, content } = matter(raw);

  // Fail the build loudly instead of publishing a broken post.
  if (!data.title) throw new Error(`content/blog/${file}: missing "title" in frontmatter`);
  if (!data.date) throw new Error(`content/blog/${file}: missing "date" in frontmatter`);

  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const date = toISODate(data.date, file, "date");
  const updated = toISODate(data.updated, file, "updated");
  return {
    slug,
    title: String(data.title),
    description: data.description ? String(data.description) : "",
    date,
    dateLabel: formatDate(date), // pre-formatted so Client Components needn't import this file
    updated,
    updatedLabel: updated ? formatDate(updated) : null,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    linkedin: data.linkedin ? String(data.linkedin) : null,
    draft: data.draft === true,
    readingTime: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    content,
  };
}

/** All published posts, newest first (each includes its Markdown `content`). */
export function getAllPosts() {
  let files;
  try {
    files = fs.readdirSync(POSTS_DIR);
  } catch {
    return []; // no content folder yet: the blog simply shows "no posts"
  }
  return files
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map(parsePost)
    .filter((p) => SHOW_DRAFTS || !p.draft)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

/** Post metadata without the body: small enough to send to Client Components. */
export function getPostSummaries() {
  return getAllPosts().map(({ content, ...meta }) => meta); // drop the body
}

/** One post by slug, or null. Looked up from the list, so a URL can never read an arbitrary file. */
export function getPost(slug) {
  return getAllPosts().find((p) => p.slug === slug) ?? null;
}

/** The posts either side of `slug` in date order, for "previous / next" links. */
export function getAdjacentPosts(slug) {
  const posts = getPostSummaries();
  const i = posts.findIndex((p) => p.slug === slug);
  return { newer: posts[i - 1] ?? null, older: posts[i + 1] ?? null };
}

/** "2026-12-04" → "Dec 4, 2026". UTC so the server and every visitor agree. */
export function formatDate(iso) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(iso));
}
