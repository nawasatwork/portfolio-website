"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { useActiveSection } from "@/hooks/useActiveSection";

/**
 * "On this page" list for a post. Reuses the navbar's useActiveSection hook:
 * the same IntersectionObserver "middle band" logic works for headings.
 * The accent bar slides to the heading you're reading (shared layoutId).
 */
export default function TableOfContents({ headings }) {
  const ids = useMemo(() => headings.map((h) => h.id), [headings]); // stable for the hook
  const active = useActiveSection(ids);

  if (headings.length < 2) return null;

  return (
    <nav aria-label="On this page">
      <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-faint">On this page</p>
      <ul className="space-y-1 border-l border-line text-sm">
        {headings.map((h) => (
          <li key={h.id} className="relative">
            {active === h.id && (
              <motion.span
                layoutId="toc-marker"
                className="absolute -left-px top-0 h-full w-0.5 rounded-full bg-accent"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            )}
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "location" : undefined}
              className={`block py-1 leading-snug transition-colors ${h.depth === 3 ? "pl-7" : "pl-4"} ${
                active === h.id ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
