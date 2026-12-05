"use client";

import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently in the middle of the screen,
 * so the navbar can highlight it.
 *
 * The rootMargin shrinks the observer's "viewport" to a thin band around the
 * vertical centre of the screen; whichever section crosses that band is active.
 * No scroll listeners, no getBoundingClientRect in a loop.
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    // Observe EVERY element with the id, not just the first. Next.js keeps
    // recently visited pages in the DOM (hidden) for instant back/forward, so
    // two blog posts can both contain e.g. id="takeaways". Hidden copies are
    // display:none and never intersect, so only the visible one can win.
    ids.forEach((id) => {
      document.querySelectorAll(`[id="${CSS.escape(id)}"]`).forEach((el) => observer.observe(el));
    });
    return () => observer.disconnect();
  }, [ids]);

  return active;
}
