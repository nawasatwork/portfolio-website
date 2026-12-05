"use client";

import { motion } from "motion/react";

/**
 * Fades and lifts its children into place the first time they scroll into view.
 *
 * - `whileInView` uses an IntersectionObserver under the hood, so nothing runs
 *   on every scroll event.
 * - `viewport.once` stops it from replaying when you scroll back up.
 * - `amount: 0.25` waits until a quarter of the element is visible.
 *
 * Usage: <Reveal delay={0.1}><h2>…</h2></Reveal>
 */
export default function Reveal({ children, delay = 0, y = 24, className, as = "div" }) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Component>
  );
}
