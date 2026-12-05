import { Bot, Code2, Database, Layers, Terminal, Workflow } from "lucide-react";
import { skillGroups } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import SpotlightCard from "@/components/ui/SpotlightCard";

/**
 * SKILLS: a Server Component.
 * The data file stores icon NAMES as strings (data stays plain JSON-like),
 * and this map turns them into components.
 *
 * The marquee is pure CSS: the list is rendered twice side by side and the
 * track slides left by exactly 50% (keyframes in globals.css), so the loop is
 * seamless. Zero JavaScript. The duplicate copy is aria-hidden for screen readers.
 */
const icons = { Bot, Code2, Database, Layers, Terminal, Workflow };

export default function Skills() {
  // A Set removes duplicates: some skills (e.g. SQL) sit in two groups, and
  // React keys must be unique within a list.
  const all = [...new Set(skillGroups.flatMap((g) => g.items))];

  return (
    <section id="skills" className="relative py-28 md:py-36">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading index={4} eyebrow="Toolbox" title="The stack" accent="I reach for." />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, i) => {
            const Icon = icons[group.icon];
            return (
              <Reveal key={group.name} delay={(i % 3) * 0.08}>
                <SpotlightCard className="h-full p-6">
                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl border border-line text-accent">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <h3 className="font-medium">{group.name}</h3>
                    </div>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <li key={item} className="rounded-lg border border-line bg-bg/40 px-2.5 py-1 text-sm text-muted transition-colors hover:border-accent/50 hover:text-ink">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </div>

      <div className="relative mt-20 overflow-hidden border-y border-line py-6 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-10">
              {all.map((item) => (
                <li key={item} className="flex items-center gap-10 whitespace-nowrap text-3xl font-semibold tracking-tight text-ink/25 sm:text-4xl">
                  {item}
                  <span aria-hidden="true" className="font-serif text-accent/60 italic">
                    *
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
