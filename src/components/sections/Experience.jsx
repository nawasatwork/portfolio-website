"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { experience } from "@/data/portfolio";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

/**
 * EXPERIENCE TIMELINE
 * The vertical line "draws" itself as you scroll through the section:
 * useScroll measures progress through the list (start of list reaches the
 * middle of the screen → end of list reaches the middle), and that 0→1 value
 * becomes the line's scaleY.
 */
export default function Experience() {
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="experience" className="relative mx-auto max-w-6xl px-6 py-28 md:py-36">
      <SectionHeading
        index={2}
        eyebrow="Experience"
        title="Where I've"
        accent="shipped."
        description="From client websites as an intern to enterprise Angular in a production team, with an internship that turned into a full-time offer."
      />

      <ol ref={listRef} className="relative ml-2 md:ml-[11rem]">
        {/* Track + animated fill */}
        <span aria-hidden="true" className="absolute left-0 top-2 h-full w-px bg-line" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY }}
          className="absolute left-0 top-2 h-full w-px origin-top bg-gradient-to-b from-accent via-accent-2 to-transparent"
        />

        {experience.map((job, i) => (
          <li key={job.company} className="relative pb-16 pl-8 last:pb-0 md:pl-12">
            {/* Node on the line */}
            <span aria-hidden="true" className="absolute -left-[5px] top-2 grid size-[11px] place-items-center">
              {job.current && <span className="absolute size-full animate-pulse-ring rounded-full bg-accent" />}
              <span className={`size-[11px] rounded-full border-2 ${job.current ? "border-accent bg-accent" : "border-ink/30 bg-bg"}`} />
            </span>

            <Reveal delay={i * 0.05}>
              <p className="mb-2 font-mono text-xs uppercase tracking-[0.15em] text-faint md:absolute md:-left-[11rem] md:top-1 md:mb-0 md:w-36 md:text-right">
                {job.period}
              </p>
              <h3 className="text-2xl font-semibold tracking-tight">
                {job.role}
                <span className="text-muted"> · {job.company}</span>
              </h3>
              {(job.location || job.current) && (
                <p className="mt-1 flex items-center gap-2 text-sm text-faint">
                  {job.location}
                  {job.current && (
                    <span className="rounded-full bg-accent/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">Current</span>
                  )}
                </p>
              )}
              <ul className="mt-5 space-y-2.5 text-muted">
                {job.points.map((point) => (
                  <li key={point} className="flex gap-3 leading-relaxed">
                    <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
              {(job.stack.length > 0 || job.links) && (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {job.stack.map((tech) => (
                    <span key={tech} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                      {tech}
                    </span>
                  ))}
                  {job.links?.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1 rounded-full bg-accent/10 px-3 py-1 font-mono text-xs text-accent hover:bg-accent/20"
                    >
                      {link.label}
                      <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  ))}
                </div>
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
