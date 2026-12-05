"use client";

import { motion } from "motion/react";

/**
 * Animated flow diagram: step → step → step.
 * Each step pops in one after another (staggered variants), the connectors
 * grow between them, and a small "packet" of light travels along the
 * connector forever to suggest data flowing through the pipeline.
 *
 * `compact` renders the small version used on project cards.
 */
const list = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item = {
  hidden: { opacity: 0, scale: 0.85, y: 6 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 22 } },
};

export default function PipelineDiagram({ steps, compact = false }) {
  return (
    <motion.ol
      variants={list}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
      className={`flex flex-wrap items-center ${compact ? "gap-y-2" : "gap-y-3"}`}
      aria-label="Pipeline steps"
    >
      {steps.map((step, i) => (
        <motion.li key={step} variants={item} className="flex items-center">
          <span
            className={`whitespace-nowrap rounded-lg border font-mono ${
              compact ? "border-line px-2 py-1 text-[10px] text-muted" : "border-accent/30 bg-accent/5 px-3 py-1.5 text-xs text-ink"
            }`}
          >
            {!compact && <span className="mr-1.5 text-accent">{String(i + 1).padStart(2, "0")}</span>}
            {step}
          </span>
          {i < steps.length - 1 && (
            <span aria-hidden="true" className={`relative mx-1.5 h-px overflow-hidden bg-line ${compact ? "w-4" : "w-8"}`}>
              <motion.span
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-accent to-transparent"
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "linear", delay: i * 0.25 }}
              />
            </span>
          )}
        </motion.li>
      ))}
    </motion.ol>
  );
}
