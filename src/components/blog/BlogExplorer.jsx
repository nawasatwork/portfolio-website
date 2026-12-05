"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowUpRight, Search, X } from "lucide-react";

/**
 * The /blog list: search box + tag filter + animated post rows.
 *
 * The page (a Server Component) passes in post metadata only, never the
 * Markdown bodies, so this island stays small. The full list is already in
 * the server HTML, so search engines see every post without running JS.
 *
 * Same animation ideas as the Projects section: the active tag's background
 * slides (layoutId), and rows that stay glide into place when the list
 * changes (`layout`, the FLIP technique).
 */
export default function BlogExplorer({ posts }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("All");

  // Tags sorted by how many posts use them, most common first.
  const tags = useMemo(() => {
    const counts = new Map();
    posts.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return ["All", ...[...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t)];
  }, [posts]);

  const visible = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return posts.filter((p) => {
      if (tag !== "All" && !p.tags.includes(tag)) return false;
      const haystack = `${p.title} ${p.description} ${p.tags.join(" ")}`.toLowerCase();
      return words.every((w) => haystack.includes(w));
    });
  }, [posts, query, tag]);

  return (
    <div>
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {tags.length > 1 && (
          <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-1 rounded-3xl border border-line p-1 md:rounded-full">
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tag === t}
                onClick={() => setTag(t)}
                className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors ${tag === t ? "text-accent-ink" : "text-muted hover:text-ink"}`}
              >
                {tag === t && (
                  <motion.span layoutId="tag-pill" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className="relative">{t}</span>
              </button>
            ))}
          </div>
        )}

        <label className="relative flex items-center md:w-72">
          <span className="sr-only">Search posts</span>
          <Search className="pointer-events-none absolute left-4 size-4 text-faint" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts…"
            className="h-11 w-full rounded-full border border-line bg-elevated/60 pl-11 pr-10 text-sm outline-none transition-colors placeholder:text-faint focus:border-accent/60 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} className="absolute right-3 grid size-6 place-items-center rounded-full text-faint hover:text-ink" aria-label="Clear search">
              <X className="size-3.5" />
            </button>
          )}
        </label>
      </div>

      <p className="sr-only" role="status">
        {visible.length} {visible.length === 1 ? "post" : "posts"} shown
      </p>

      <LayoutGroup>
        <motion.ul layout className="border-t border-line">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((post, i) => (
              <motion.li
                key={post.slug}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.04 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                className="border-b border-line"
              >
                <PostRow post={post} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </LayoutGroup>

      {visible.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-muted">No posts match {query ? `“${query}”` : "this topic"} yet.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTag("All");
            }}
            className="mt-4 text-sm text-accent underline-offset-4 hover:underline"
          >
            Show all posts
          </button>
        </div>
      )}
    </div>
  );
}

function PostRow({ post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group relative grid gap-3 py-8 md:grid-cols-[9rem_1fr_auto] md:gap-8">
      {/* Hover wash that fades in behind the row */}
      <span aria-hidden="true" className="absolute -inset-x-4 inset-y-0 -z-10 rounded-2xl bg-ink/[0.03] opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:bg-white/[0.03]" />

      <div className="flex items-center gap-3 font-mono text-xs text-faint md:flex-col md:items-start md:gap-1 md:pt-1.5">
        <time dateTime={post.date}>{post.dateLabel}</time>
        <span>{post.readingTime} min read</span>
      </div>

      <div className="min-w-0">
        <h2 className="text-2xl font-semibold tracking-tight text-balance transition-colors group-hover:text-accent sm:text-[1.7rem]">
          {post.title}
          {post.draft && <span className="ml-3 rounded-full border border-dashed border-accent-2/60 px-2 py-0.5 align-middle font-mono text-[10px] uppercase tracking-widest text-accent-2">Draft</span>}
        </h2>
        {post.description && <p className="mt-2 max-w-2xl leading-relaxed text-muted text-pretty">{post.description}</p>}
        {post.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
            {post.tags.map((t) => (
              <li key={t} className="rounded-full bg-ink/[0.05] px-2.5 py-1 font-mono text-[11px] text-muted dark:bg-white/[0.06]">
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>

      <span className="hidden size-11 place-items-center self-center rounded-full border border-line text-faint transition-all duration-300 group-hover:-rotate-45 group-hover:border-accent/50 group-hover:text-accent md:grid">
        <ArrowUpRight className="size-4 rotate-45" />
      </span>
    </Link>
  );
}
