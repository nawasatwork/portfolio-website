"use client";

import { Accessibility, Command, FileText, Gauge, Layers, Palette, Search, SunMoon, Wand2 } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import SpotlightCard from "@/components/ui/SpotlightCard";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { OPEN_PALETTE_EVENT } from "@/components/layout/CommandPalette";
import { toggleTheme } from "@/lib/theme";
import { socials } from "@/data/portfolio";

/**
 * "UNDER THE HOOD": the portfolio presenting itself as a project.
 * Each card names a technique used on this page, and two buttons let the
 * visitor try the fancier ones (command palette, theme transition) right here.
 */
const features = [
  {
    icon: Layers,
    title: "Server Components first",
    body: "Built on the Next.js App Router. Static text renders on the server; only interactive pieces ship JavaScript to the browser.",
  },
  {
    icon: Wand2,
    title: "Physics-based motion",
    body: "Motion springs, scroll-linked transforms and shared-layout transitions: project cards expand into their case studies.",
  },
  {
    icon: Gauge,
    title: "A 60fps canvas hero",
    body: "The particle field is one <canvas>, paused when off screen or in a hidden tab, and scaled to the device.",
  },
  {
    icon: Command,
    title: "Command palette",
    body: "Ctrl/⌘ + K opens a keyboard-first launcher, built from scratch on the ARIA combobox pattern.",
  },
  {
    icon: Palette,
    title: "Flash-free theming",
    body: "An inline script applies the theme before first paint; the View Transitions API reveals the new theme as a circle.",
  },
  {
    icon: Accessibility,
    title: "Accessible by default",
    body: "Semantic landmarks, a skip link, visible keyboard focus, focus-trapped dialogs and labelled, screen-reader-friendly forms.",
  },
  {
    icon: Search,
    title: "SEO & sharing",
    body: "Metadata API, a generated Open Graph image, sitemap, robots.txt and JSON-LD structured data.",
  },
  {
    icon: FileText,
    title: "Content as files",
    body: "Portfolio content lives in one data module; blog posts are Markdown files, highlighted and rendered to static HTML at build time.",
  },
];

const github = socials.find((s) => s.label === "GitHub");

export default function UnderTheHood() {
  return (
    <section id="under-the-hood" className="relative mx-auto max-w-6xl px-6 py-28 md:py-36">
      <SectionHeading
        index={5}
        eyebrow="Under the hood"
        title="This site is"
        accent="a project, too."
        description="I designed and built this portfolio from an empty folder. Here's what's running behind what you're looking at."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, body }, i) => (
          <Reveal key={title} delay={(i % 4) * 0.06}>
            <SpotlightCard className="h-full p-6">
              <div className="relative">
                <Icon className="size-5 text-accent" aria-hidden="true" />
                <h3 className="mt-4 font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1}>
        <div className="mt-8 flex flex-col items-start gap-5 rounded-3xl border border-line bg-elevated/60 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-faint">Try it</p>
            <p className="mt-1 text-muted">
              Built with <span className="text-ink">Next.js · React · Tailwind CSS · Motion</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-accent/50"
            >
              <Command className="size-4" /> Open palette
            </button>
            <button
              type="button"
              onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:border-accent/50"
            >
              <SunMoon className="size-4" /> Switch theme
            </button>
            <a
              href={github.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm text-bg hover:opacity-90"
            >
              <GithubIcon className="size-4" /> GitHub
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
