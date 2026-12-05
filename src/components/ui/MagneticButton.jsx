"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

/**
 * A link/button that is gently pulled toward the cursor, then springs back.
 *
 * useMotionValue holds x/y OUTSIDE React state (no re-renders on mouse move);
 * useSpring smooths them with physics, so the motion feels springy, not linear.
 * `strength` = how far (as a fraction of the cursor offset) the button follows.
 */
export default function MagneticButton({ children, className = "", strength = 0.3, href, ...props }) {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 250, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 250, damping: 18, mass: 0.4 });

  function onMove(e) {
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  }
  function reset() {
    x.set(0);
    y.set(0);
  }

  const Component = href ? motion.a : motion.button;
  return (
    <Component
      ref={ref}
      href={href}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x, y }}
      whileTap={{ scale: 0.96 }}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
