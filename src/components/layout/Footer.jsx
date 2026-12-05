import Link from "next/link";
import { Clock, MapPin, Rss } from "lucide-react";
import { profile, socials } from "@/data/portfolio";
import LocalTime from "@/components/ui/LocalTime";

/**
 * Server Component. Only <LocalTime> (the live clock) is a client island.
 * No copyright year on purpose: reading the current date during prerender is
 * not allowed with cacheComponents, and a hardcoded year goes stale.
 */
export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          Designed & built by <span className="text-ink">{profile.name}</span>.{" "}
          <Link href="/#under-the-hood" className="underline decoration-line underline-offset-4 hover:text-ink hover:decoration-accent">
            See how
          </Link>
          .
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5" aria-hidden="true" /> {profile.location}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" /> <LocalTime timeZone={profile.timezone} /> {profile.timezoneLabel}
          </span>
          <Link href="/blog" className="hover:text-accent">
            Blog
          </Link>
          <a href="/feed.xml" className="flex items-center gap-1 hover:text-accent">
            <Rss className="size-3.5" aria-hidden="true" /> RSS
          </a>
          {socials.map((s) => (
            <a key={s.label} href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="hover:text-accent">
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
