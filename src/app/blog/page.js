import { Rss } from "lucide-react";
import { getPostSummaries } from "@/lib/blog";
import { profile, socials } from "@/data/portfolio";
import Reveal from "@/components/ui/Reveal";
import BlogExplorer from "@/components/blog/BlogExplorer";

const description = `Notes on AI, full-stack development and the projects ${profile.shortName} builds.`;

export const metadata = {
  title: "Blog",
  description,
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { type: "website", url: "/blog", title: `Blog | ${profile.shortName}`, description },
};

const linkedin = socials.find((s) => s.label === "LinkedIn");

/**
 * /blog: a Server Component. It reads post metadata from disk at build time
 * and hands it to <BlogExplorer>, the only interactive part.
 */
export default function BlogIndex() {
  const posts = getPostSummaries();

  return (
    <section className="relative mx-auto max-w-5xl overflow-x-clip px-6 pb-28 pt-36 md:pt-44">
      {/* soft glow behind the title */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-accent/15 to-accent-2/15 blur-3xl" />

      <header className="mb-14 max-w-3xl">
        <Reveal>
          <p className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-faint">
            <span className="text-accent">~/blog</span>
            <span className="h-px w-8 bg-line" aria-hidden="true" />
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl md:text-7xl">
            Writing <span className="font-serif font-normal italic text-gradient">things down.</span>
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mt-6 text-lg leading-relaxed text-muted text-pretty">
            Notes on AI, full-stack development and what I learn shipping real projects. Most of these start as LinkedIn posts; this is where they live in full.
          </p>
        </Reveal>
        <Reveal delay={0.22}>
          <div className="mt-7 flex flex-wrap gap-3 text-sm">
            <a href="/feed.xml" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-muted transition-colors hover:border-accent/50 hover:text-ink">
              <Rss className="size-4 text-accent" aria-hidden="true" /> RSS feed
            </a>
            <a href={linkedin.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-muted transition-colors hover:border-accent/50 hover:text-ink">
              Follow on LinkedIn
            </a>
          </div>
        </Reveal>
      </header>

      {posts.length > 0 ? (
        <BlogExplorer posts={posts} />
      ) : (
        <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">The first post is on its way.</p>
      )}
    </section>
  );
}
