"use client";

import { motion, useScroll, useSpring } from "motion/react";

/**
 * Thin gradient bar at the very top that fills as you scroll.
 * useScroll gives scrollYProgress (0 → 1) as a motion value; we map it to
 * scaleX (a GPU-friendly transform, no layout work) and smooth it with a spring.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-accent to-accent-2"
    />
  );
}
