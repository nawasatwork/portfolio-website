import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getAdjacentPosts, getAllPosts, getPost } from "@/lib/blog";
import { renderMarkdown } from "@/lib/markdown";
import { profile } from "@/data/portfolio";
import { siteUrl } from "@/lib/site";
import Reveal from "@/components/ui/Reveal";
import ArticleBody from "@/components/blog/ArticleBody";
import TableOfContents from "@/components/blog/TableOfContents";
import ShareButtons from "@/components/blog/ShareButtons";
import { LinkedinIcon } from "@/components/ui/BrandIcons";

/**
 * /blog/[slug]: one page per Markdown file.
 *
 * generateStaticParams lists every slug at build time, so each post is
 * prerendered to static HTML. With Cache Components, it must return at least
 * one entry, so an empty blog returns a placeholder that renders the 404.
 */
const PLACEHOLDER = "__no-posts__";

export function generateStaticParams() {
  const posts = getAllPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      url: `/blog/${post.slug}`,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [profile.name],
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
  };
}

/**
 * WHY THE <Suspense>: Next.js 16 "instant navigations".
 * With Partial Prefetching, Next.js prefetches ONE shared "app shell" for this
 * route and reuses it for every post link, so clicking any post paints
 * immediately. `params` is different for every URL, so reading it at the top
 * would tie the shell to one link. Instead the params promise is passed,
 * un-awaited, into <Post> inside a Suspense boundary:
 *  - client navigation: the skeleton shows instantly, the post streams in;
 *  - first load / crawlers: posts are known at build time, so the static
 *    HTML already contains the full article (no skeleton).
 */
export default function PostPage({ params }) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      <Post params={params} />
    </Suspense>
  );
}

/** Same outline as the real header, so nothing jumps when the post arrives. */
function PostSkeleton() {
  const bar = "rounded-full bg-ink/[0.07] dark:bg-white/[0.07] animate-pulse";
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-32 md:pt-40" aria-busy="true" aria-label="Loading post">
      <div className="max-w-3xl">
        <div className={`h-3 w-24 ${bar}`} />
        <div className="mt-8 flex gap-2">
          <div className={`h-6 w-16 ${bar}`} />
          <div className={`h-6 w-20 ${bar}`} />
        </div>
        <div className={`mt-6 h-12 w-full ${bar}`} />
        <div className={`mt-3 h-12 w-2/3 ${bar}`} />
        <div className={`mt-8 h-5 w-5/6 ${bar}`} />
        <div className="mt-8 h-[4.5rem] border-y border-line" />
        <div className="mt-14 space-y-4">
          {[100, 96, 92, 98, 60].map((w, i) => (
            <div key={i} className={`h-4 ${bar}`} style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

async function Post({ params }) {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : getPost(slug);
  if (!post) notFound();

  const { html, headings } = await renderMarkdown(post.content);
  const { newer, older } = getAdjacentPosts(post.slug);
  const url = `${siteUrl}/blog/${post.slug}`;

  // schema.org BlogPosting: lets search engines show the date, author, etc.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    url,
    mainEntityOfPage: url,
    keywords: post.tags.join(", "),
    author: { "@type": "Person", name: profile.name, url: siteUrl },
    ...(post.linkedin && { sameAs: post.linkedin }),
  };

  return (
    <article className="relative mx-auto max-w-6xl overflow-x-clip px-6 pb-24 pt-32 md:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div aria-hidden="true" className="pointer-events-none absolute -top-10 left-1/4 -z-10 h-80 w-[36rem] rounded-full bg-gradient-to-r from-accent/12 to-accent-2/12 blur-3xl" />

      <header className="max-w-3xl">
        <Reveal y={12}>
          <Link href="/blog" className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-faint transition-colors hover:text-accent">
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" /> All posts
          </Link>
        </Reveal>

        {post.tags.length > 0 && (
          <Reveal delay={0.05} y={12}>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
              {post.tags.map((t) => (
                <li key={t} className="rounded-full border border-accent/30 px-3 py-1 font-mono text-[11px] text-accent">
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal delay={0.1}>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl md:text-6xl">{post.title}</h1>
        </Reveal>
        {post.description && (
          <Reveal delay={0.16}>
            <p className="mt-6 text-xl leading-relaxed text-muted text-pretty">{post.description}</p>
          </Reveal>
        )}

        <Reveal delay={0.22}>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-line py-4 text-sm text-muted">
            <span className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-ink font-mono text-xs font-semibold text-bg">{profile.initials}</span>
              <span className="text-ink">{profile.shortName}</span>
            </span>
            <span className="font-mono text-xs">
              <time dateTime={post.date}>{post.dateLabel}</time>
              {post.updatedLabel && (
                <>
                  {" · updated "}
                  <time dateTime={post.updated}>{post.updatedLabel}</time>
                </>
              )}
              {` · ${post.readingTime} min read`}
            </span>
            {post.linkedin && (
              <a href={post.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 font-mono text-xs hover:text-accent">
                <LinkedinIcon className="size-3.5" /> Discuss on LinkedIn
              </a>
            )}
            <div className="sm:ml-auto">
              <ShareButtons url={url} title={post.title} />
            </div>
          </div>
        </Reveal>
      </header>

      {/* minmax(0, 1fr) on every screen size: a grid column's minimum width is
          otherwise its widest content (a long code line), which would push the
          article off the side of a phone screen. */}
      <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-16 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <ArticleBody html={html} />

        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <TableOfContents headings={headings} />
          </div>
        </aside>
      </div>

      <footer className="mt-20 max-w-3xl">
        <div className="flex flex-col gap-5 rounded-3xl border border-line bg-elevated/60 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">Thanks for reading.</p>
            <p className="mt-1 text-sm text-muted">
              {post.linkedin ? (
                <>
                  Questions or thoughts?{" "}
                  <a href={post.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4 hover:underline">
                    Join the discussion on LinkedIn
                  </a>
                  .
                </>
              ) : (
                <>
                  Questions or thoughts?{" "}
                  <Link href="/#contact" className="text-accent underline-offset-4 hover:underline">
                    Get in touch
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
          <ShareButtons url={url} title={post.title} />
        </div>

        {(newer || older) && (
          <nav aria-label="More posts" className="mt-8 grid gap-4 sm:grid-cols-2">
            {older ? <AdjacentLink post={older} label="Previous post" direction="prev" /> : <span className="hidden sm:block" />}
            {newer && <AdjacentLink post={newer} label="Next post" direction="next" />}
          </nav>
        )}
      </footer>
    </article>
  );
}

function AdjacentLink({ post, label, direction }) {
  const next = direction === "next";
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex flex-col gap-2 rounded-3xl border border-line p-6 transition-colors hover:border-accent/40 ${next ? "sm:items-end sm:text-right" : ""}`}
    >
      <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
        {!next && <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />}
        {label}
        {next && <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />}
      </span>
      <span className="font-medium text-balance transition-colors group-hover:text-accent">{post.title}</span>
    </Link>
  );
}
