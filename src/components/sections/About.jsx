import { Briefcase, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { learning, profile, stats } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import SpotlightCard from "@/components/ui/SpotlightCard";
import CountUp from "@/components/ui/CountUp";

/**
 * ABOUT: a Server Component. The text is rendered to HTML on the server
 * (great for SEO and first paint); only the small interactive pieces
 * (Reveal, SpotlightCard, CountUp) are client components.
 */
export default function About() {
  const facts = [
    { icon: Briefcase, label: "Now", value: "Full-Stack Developer, Auxilio Tech" },
    { icon: GraduationCap, label: "Education", value: "BSc Computer Science, SZABIST (2026)" },
    { icon: MapPin, label: "Based in", value: `${profile.location} · ${profile.timezoneLabel}` },
  ];

  return (
    <section id="about" className="relative mx-auto max-w-6xl px-6 py-28 md:py-36">
      <SectionHeading index={1} eyebrow="About" title="Production first," accent="since day one." />

      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6 text-lg leading-relaxed text-muted text-pretty">
          {profile.about.map((paragraph, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p className={i === 0 ? "text-ink" : ""}>{paragraph}</p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15}>
          <SpotlightCard className="p-6">
            <ul className="relative space-y-5">
              {facts.map(({ icon: Icon, label, value }) => (
                <li key={label} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line text-accent">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">{label}</p>
                    <p className="mt-0.5 text-sm">{value}</p>
                  </div>
                </li>
              ))}
              <li className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line text-accent-2">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">Currently learning</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {learning.map((item) => (
                      <span key={item} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            </ul>
          </SpotlightCard>
        </Reveal>
      </div>

      <dl className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08} className="flex flex-col bg-bg p-6 sm:p-8">
            <dt className="order-2 mt-2 text-sm text-muted">{stat.label}</dt>
            <dd className="text-4xl font-semibold tracking-tight sm:text-5xl">
              <CountUp value={stat.value} suffix={stat.suffix} />
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
