"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { projects } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import PipelineDiagram from "@/components/ui/PipelineDiagram";
import ProjectModal from "@/components/ui/ProjectModal";

/**
 * PROJECTS
 * - Filter tabs: the active-tab background slides between tabs (layoutId).
 * - Filtering: cards that leave animate out, the rest glide to their new grid
 *   positions. That's the `layout` prop: Motion measures each card before and
 *   after the change and animates the difference (the FLIP technique).
 * - Clicking a card opens <ProjectModal>, which shares the card's layoutId,
 *   so the card itself appears to expand into the modal.
 */
const filters = ["All", ...new Set(projects.map((p) => p.category))];

const alsoShipped = [
  { label: "autotroop.us", note: "Towing services · Quantum Media Labs", href: "https://autotroop.us" },
  { label: "tamiratico.com", note: "Road-project services · Quantum Media Labs", href: "https://tamiratico.com" },
];

export default function Projects() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const visible = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" className="relative mx-auto max-w-6xl px-6 py-28 md:py-36">
      <SectionHeading
        index={3}
        eyebrow="Selected work"
        title="Things I've built"
        accent="for real clients."
        description="Each card opens a short case study in the same order I'd walk through it in an interview: the problem, what I built, what broke, and how I fixed it."
      />

      <div role="tablist" aria-label="Filter projects" className="mb-10 inline-flex flex-wrap gap-1 rounded-full border border-line p-1">
        {filters.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${filter === f ? "text-accent-ink" : "text-muted hover:text-ink"}`}
          >
            {filter === f && (
              <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
            )}
            <span className="relative">{f}</span>
          </button>
        ))}
      </div>

      <LayoutGroup>
        <motion.ul layout className="grid gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visible.map((project, i) => (
              <motion.li
                key={project.slug}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, delay: i * 0.03 }}
                className={i === 0 && filter === "All" ? "md:col-span-2" : ""}
              >
                <ProjectCard project={project} wide={i === 0 && filter === "All"} onOpen={() => setSelected(project)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        <AnimatePresence>{selected && <ProjectModal key={selected.slug} project={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
      </LayoutGroup>

      <div className="mt-12 flex flex-col gap-4 rounded-3xl border border-dashed border-line p-6 sm:flex-row sm:items-center">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-faint sm:w-40">Also shipped</p>
        <ul className="flex flex-1 flex-wrap gap-3">
          {alsoShipped.map((site) => (
            <li key={site.href}>
              <a href={site.href} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-2xl border border-line px-4 py-2.5 hover:border-accent/50">
                <span>
                  <span className="block text-sm">{site.label}</span>
                  <span className="block text-xs text-faint">{site.note}</span>
                </span>
                <ArrowUpRight className="size-4 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProjectCard({ project, wide, onOpen }) {
  return (
    <motion.article
      layoutId={`card-${project.slug}`}
      className="group relative h-full overflow-hidden rounded-3xl border border-line bg-elevated/60 transition-colors hover:border-accent/40"
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      {/* Decorative gradient that brightens on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gradient-to-br from-accent/20 to-accent-2/20 opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
      />

      <button type="button" onClick={onOpen} className="relative flex h-full w-full flex-col p-7 text-left sm:p-8" aria-haspopup="dialog">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">{project.category}</span>
          <span className="font-mono text-[11px] text-faint">{project.type}</span>
        </div>

        <h3 className={`mt-5 font-semibold tracking-tight ${wide ? "text-3xl sm:text-4xl" : "text-2xl"}`}>{project.title}</h3>
        <p className={`mt-3 leading-relaxed text-muted ${wide ? "max-w-2xl text-lg" : ""}`}>{project.tagline}</p>

        <div className="mt-6">
          <PipelineDiagram steps={project.pipeline} compact />
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 pt-8">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.slice(0, wide ? 6 : 4).map((tech) => (
              <span key={tech} className="rounded-full bg-ink/[0.05] px-2.5 py-1 font-mono text-[11px] text-muted dark:bg-white/[0.06]">
                {tech}
              </span>
            ))}
          </div>
          <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted transition-colors group-hover:text-accent">
            Case study
            <span className="grid size-8 place-items-center rounded-full border border-line transition-all duration-300 group-hover:rotate-90 group-hover:border-accent/50">
              <Plus className="size-4" />
            </span>
          </span>
        </div>
      </button>
    </motion.article>
  );
}
