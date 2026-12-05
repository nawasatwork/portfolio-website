import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getPostSummaries } from "@/lib/blog";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import SpotlightCard from "@/components/ui/SpotlightCard";

/**
 * "Latest writing" on the home page: the three newest blog posts.
 * A Server Component that reads the posts at build time, so this section
 * ships no JavaScript of its own (only the Reveal/Spotlight islands).
 * It disappears entirely while there are no posts.
 */
export default function Writing() {
  const posts = getPostSummaries().slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section id="writing" className="relative mx-auto max-w-6xl px-6 py-28 md:py-36">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          index={6}
          eyebrow="Writing"
          title="Thinking"
          accent="out loud."
          description="What I'm learning about AI and building software, written up properly."
        />
        <Reveal className="mb-14 shrink-0">
          <Link href="/blog" className="group inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-accent/50">
            All posts <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>

      <ul className="grid gap-5 md:grid-cols-3">
        {posts.map((post, i) => (
          <Reveal as="li" key={post.slug} delay={i * 0.08}>
            <SpotlightCard className="h-full">
              <Link href={`/blog/${post.slug}`} className="group relative flex h-full flex-col p-7">
                <p className="font-mono text-xs text-faint">
                  <time dateTime={post.date}>{post.dateLabel}</time> · {post.readingTime} min read
                </p>
                <h3 className="mt-4 text-xl font-semibold tracking-tight text-balance transition-colors group-hover:text-accent">{post.title}</h3>
                {post.description && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{post.description}</p>}
                <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 2).map((t) => (
                      <span key={t} className="rounded-full bg-ink/[0.05] px-2.5 py-1 font-mono text-[11px] text-muted dark:bg-white/[0.06]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <ArrowUpRight className="size-5 shrink-0 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                </div>
              </Link>
            </SpotlightCard>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
