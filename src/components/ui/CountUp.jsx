"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";

/**
 * Counts from 0 to `value` once the number scrolls into view.
 * `animate()` drives the number and we write straight into the DOM node's
 * textContent on each frame, so React does not re-render 60 times a second.
 */
export default function CountUp({ value, suffix = "", duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, value, suffix, duration]);

  // Server HTML shows the final value, so the number is correct without JS and for crawlers.
  return <span ref={ref}>{`${value}${suffix}`}</span>;
}
