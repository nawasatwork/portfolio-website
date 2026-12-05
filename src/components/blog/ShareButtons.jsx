"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { LinkedinIcon, XIcon } from "@/components/ui/BrandIcons";

/**
 * Share a post: copy its link, or open LinkedIn's / X's share dialog.
 * Share URLs are plain links with the post URL encoded into the query string,
 * so no third-party scripts or tracking widgets are loaded.
 */
export default function ShareButtons({ url, title }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  const base = "grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent/50 hover:text-ink";

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={copy} className={base} aria-label={copied ? "Link copied" : "Copy link"} title="Copy link">
        {copied ? <Check className="size-4 text-accent" /> : <Link2 className="size-4" />}
      </button>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label="Share on LinkedIn"
        title="Share on LinkedIn"
      >
        <LinkedinIcon className="size-4" />
      </a>
      <a
        href={`https://x.com/intent/post?url=${u}&text=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label="Share on X"
        title="Share on X"
      >
        <XIcon className="size-3.5" />
      </a>
    </div>
  );
}
