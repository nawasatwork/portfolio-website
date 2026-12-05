"use client";

import { useEffect, useRef } from "react";

/**
 * Renders a post's pre-built HTML and makes its "Copy" buttons work.
 *
 * The HTML comes from our own Markdown files, rendered at build time by
 * lib/markdown.js (which drops any raw HTML), so injecting it is safe.
 *
 * EVENT DELEGATION: instead of a listener per code block, ONE click listener
 * on the article checks whether the click came from a [data-copy-code] button.
 * Works for any number of blocks, with nothing to attach or clean up per block.
 */
export default function ArticleBody({ html }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    const timers = new Set();

    async function onClick(e) {
      const button = e.target.closest?.("[data-copy-code]");
      if (!button || !root.contains(button)) return;
      const code = button.closest("figure")?.querySelector("pre code")?.textContent ?? ""; // exact source text
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = "Copied";
      } catch {
        button.textContent = "Press Ctrl+C";
      }
      button.dataset.copied = "";
      const t = setTimeout(() => {
        button.textContent = "Copy";
        delete button.dataset.copied;
        timers.delete(t);
      }, 1600);
      timers.add(t);
    }

    root.addEventListener("click", onClick);
    return () => {
      root.removeEventListener("click", onClick);
      timers.forEach(clearTimeout);
    };
  }, []);

  return <div ref={ref} className="article" dangerouslySetInnerHTML={{ __html: html }} />;
}
