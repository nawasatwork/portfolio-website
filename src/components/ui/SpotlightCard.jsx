"use client";

import { useRef } from "react";

/**
 * A card with a soft light that follows the cursor.
 *
 * How it works: on pointer move we write the cursor position into two CSS
 * variables (--x, --y) on the element. A radial-gradient in the ::before layer
 * reads those variables. We never call setState, so React does NOT re-render
 * on mouse move: the browser only repaints one gradient. Cheap and smooth.
 */
export default function SpotlightCard({ children, className = "", as: Tag = "div", ...props }) {
  const ref = useRef(null);

  function handlePointerMove(e) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }

  return (
    <Tag
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`group/spot relative overflow-hidden rounded-3xl border border-line bg-elevated/60 backdrop-blur-sm transition-colors duration-300 hover:border-accent/40
        before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-500 hover:before:opacity-100
        before:bg-[radial-gradient(420px_circle_at_var(--x,50%)_var(--y,50%),var(--glow),transparent_60%)] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
