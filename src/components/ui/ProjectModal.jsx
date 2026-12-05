"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import PipelineDiagram from "./PipelineDiagram";

/**
 * CASE-STUDY MODAL
 * The panel shares `layoutId` with the card that opened it, so Motion
 * animates the card growing into the modal (a "shared element transition"),
 * and shrinking back on close.
 *
 * Dialog behaviour done by hand:
 *  - Esc closes, clicking the backdrop closes.
 *  - Page scroll is locked while open.
 *  - Focus moves to the close button on open, Tab is kept inside the dialog
 *    (a small focus trap), and focus returns to the card on close.
 */
const storyBlocks = [
  { key: "problem", label: "The problem" },
  { key: "built", label: "What I built" },
  { key: "broke", label: "What broke" },
  { key: "solved", label: "How I solved it" },
];

export default function ProjectModal({ project, onClose }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    const panel = panelRef.current;
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const focusables = panelRef.current.querySelectorAll("a[href], button");
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      // This cleanup runs when the close animation ENDS. Only hand focus back
      // if nothing else took it meanwhile (e.g. the command palette was opened).
      const current = document.activeElement;
      if (!current || current === document.body || panel?.contains(current)) opener?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6">
      <motion.div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        ref={panelRef}
        layoutId={`card-${project.slug}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`modal-title-${project.slug}`}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-line bg-elevated shadow-2xl"
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
      >
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.15 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="p-6 sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                {project.category} · {project.type}
              </p>
              <h3 id={`modal-title-${project.slug}`} className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                {project.title}
              </h3>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted hover:text-ink"
            >
              <X className="size-4" />
            </button>
          </div>

          <p className="mt-4 text-lg text-muted">{project.tagline}</p>

          <div className="mt-8 rounded-2xl border border-line bg-bg/50 p-5">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-faint">How it flows</p>
            <PipelineDiagram steps={project.pipeline} />
          </div>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {storyBlocks.map((block, i) => (
              <motion.li
                key={block.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.07 }}
                className="rounded-2xl border border-line p-5"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
                  <span className="text-accent">{String(i + 1).padStart(2, "0")}</span> {block.label}
                </p>
                <p className="mt-2 leading-relaxed text-muted">{project.story[block.key]}</p>
              </motion.li>
            ))}
          </ol>

          <p className="mt-6 rounded-2xl bg-accent/10 p-5 text-ink">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">Outcome · </span>
            {project.story.outcome}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span key={tech} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                  {tech}
                </span>
              ))}
            </div>
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:brightness-110"
              >
                {link.label} <ArrowUpRight className="size-4" />
              </a>
            ))}
            {project.links.length === 0 && <span className="text-sm text-faint">Client project · source is private</span>}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
