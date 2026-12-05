"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Check, Copy, CornerDownLeft, Download, ExternalLink, FileText, Newspaper, Search, SunMoon } from "lucide-react";
import { profile, projects, sections, socials } from "@/data/portfolio";
import { toggleTheme } from "@/lib/theme";

/** Other components open the palette by dispatching this window event. */
export const OPEN_PALETTE_EVENT = "open-command-palette";

/**
 * ⌘K / Ctrl+K COMMAND PALETTE
 * ---------------------------
 * A developer-style launcher: jump to sections, open projects, blog posts and
 * profiles, copy my email, download the resume, switch theme, all from the keyboard.
 * `posts` (titles/tags only) is passed in by the root layout, a Server
 * Component that reads them from disk; this client file can't use `fs`.
 *
 * Accessibility: follows the WAI-ARIA "combobox + listbox" pattern.
 * The text box keeps focus the whole time; arrow keys move a virtual
 * highlight (aria-activedescendant) instead of moving real focus.
 */
export default function CommandPalette({ posts = [] }) {
  const router = useRouter();
  const isHome = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [toast, setToast] = useState(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const lastFocused = useRef(null);

  const close = useCallback(() => {
    setOpen(false);
    lastFocused.current?.focus?.(); // give focus back to whatever opened us
  }, []);

  const notify = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 1800);
  }, []);

  // Every action the palette can run. `run` closes over helpers.
  const commands = useMemo(() => {
    // On the home page, jump to the section; anywhere else, go home first.
    const go = (id) => () => (isHome ? (window.location.hash = id) : router.push(`/#${id}`));
    const visit = (href) => () => router.push(href);
    const openUrl = (url) => () => window.open(url, "_blank", "noopener,noreferrer");
    return [
      ...sections.map((s) => ({ id: `go-${s.id}`, group: "Navigate", label: `Go to ${s.label}`, icon: ArrowRight, run: go(s.id) })),
      { id: "go-blog", group: "Navigate", label: "Go to Blog", hint: `${posts.length} posts`, icon: Newspaper, run: visit("/blog") },
      ...posts.map((p) => ({ id: `post-${p.slug}`, group: "Blog", label: p.title, hint: p.tags.slice(0, 2).join(" · "), icon: FileText, run: visit(`/blog/${p.slug}`) })),
      ...projects.map((p) => ({
        id: `project-${p.slug}`,
        group: "Projects",
        label: p.title,
        hint: p.category,
        icon: p.links[0] ? ExternalLink : ArrowRight,
        run: p.links[0] ? openUrl(p.links[0].href) : go("projects"),
      })),
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        hint: profile.email,
        icon: Copy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            notify("Email copied to clipboard");
          } catch {
            window.location.href = `mailto:${profile.email}`;
          }
        },
      },
      {
        id: "resume",
        group: "Actions",
        label: "Download resume (PDF)",
        icon: Download,
        run: () => {
          const a = document.createElement("a");
          a.href = profile.resume;
          a.download = "";
          a.click();
        },
      },
      { id: "theme", group: "Actions", label: "Toggle light / dark theme", icon: SunMoon, run: () => toggleTheme() },
      ...socials
        .filter((s) => s.label !== "Email")
        .map((s) => ({ id: `social-${s.label}`, group: "Elsewhere", label: `Open ${s.label}`, hint: s.handle, icon: ExternalLink, run: openUrl(s.href) })),
    ];
  }, [notify, isHome, router, posts]);

  // Simple filtering: every word typed must appear in the label, group or hint.
  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return commands;
    return commands.filter((c) => {
      const haystack = `${c.label} ${c.group} ${c.hint ?? ""}`.toLowerCase();
      return words.every((w) => haystack.includes(w));
    });
  }, [commands, query]);

  // Global shortcut + the custom open event from the navbar button.
  // State is reset here, in the event handler, rather than in an effect:
  // React recommends updating state in response to events, not after renders.
  useEffect(() => {
    function show() {
      lastFocused.current = document.activeElement;
      setQuery("");
      setActiveIndex(0);
      setOpen(true);
    }
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close();
        else show();
      } else if (e.key === "Escape" && open) {
        close(); // works even if focus somehow left the input
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, show);
    };
  }, [open, close]);

  // While open: lock page scroll and put the cursor in the search box.
  // (Focusing on the next frame is more reliable than the autoFocus attribute
  // when the element mounts inside an animation.)
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Keep the highlighted row scrolled into view.
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function runCommand(command) {
    close();
    // Run after the close animation starts so focus/scroll changes don't fight it.
    requestAnimationFrame(() => command.run());
  }

  function onInputKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      runCommand(results[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  }

  // Group the filtered results for display, but keep one flat index for keyboard nav.
  let flatIndex = -1;
  const groups = [...new Set(results.map((r) => r.group))];

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && close()}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-elevated shadow-2xl shadow-black/30"
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <Search className="size-4 shrink-0 text-faint" aria-hidden="true" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={onInputKeyDown}
                  placeholder="Type a command or search…"
                  className="h-14 w-full bg-transparent text-base outline-none placeholder:text-faint focus-visible:outline-none"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="palette-list"
                  aria-activedescendant={results[activeIndex] ? `cmd-${results[activeIndex].id}` : undefined}
                  aria-autocomplete="list"
                />
                <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-faint">ESC</kbd>
              </div>

              <ul ref={listRef} id="palette-list" role="listbox" className="max-h-[52vh] overflow-y-auto p-2">
                {results.length === 0 && <li className="px-3 py-10 text-center text-sm text-faint">No results for “{query}”</li>}
                {groups.map((group) => (
                  <li key={group} role="presentation">
                    <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{group}</p>
                    <ul role="presentation">
                      {results
                        .filter((r) => r.group === group)
                        .map((cmd) => {
                          flatIndex += 1;
                          const index = flatIndex;
                          const isActive = index === activeIndex;
                          const Icon = cmd.icon;
                          return (
                            <li
                              key={cmd.id}
                              id={`cmd-${cmd.id}`}
                              role="option"
                              aria-selected={isActive}
                              data-index={index}
                              onMouseMove={() => setActiveIndex(index)}
                              onClick={() => runCommand(cmd)}
                              className={`relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${isActive ? "text-ink" : "text-muted"}`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="palette-highlight"
                                  className="absolute inset-0 -z-0 rounded-xl bg-accent/10"
                                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                                />
                              )}
                              <Icon className={`relative size-4 ${isActive ? "text-accent" : ""}`} aria-hidden="true" />
                              <span className="relative flex-1 truncate">{cmd.label}</span>
                              {cmd.hint && <span className="relative hidden truncate font-mono text-xs text-faint sm:inline">{cmd.hint}</span>}
                              {isActive && <CornerDownLeft className="relative size-3.5 text-faint" aria-hidden="true" />}
                            </li>
                          );
                        })}
                    </ul>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 font-mono text-[10px] text-faint">
                <span>↑↓ navigate</span>
                <span>↵ select</span>
                <span className="ml-auto">⌘K / Ctrl+K anywhere</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tiny toast for feedback like "Email copied" */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-elevated px-4 py-2 text-sm shadow-xl"
          >
            <Check className="size-4 text-accent" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
