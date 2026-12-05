"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Command, Menu, X } from "lucide-react";
import { profile, sections } from "@/data/portfolio";
import { useActiveSection } from "@/hooks/useActiveSection";
import { OPEN_PALETTE_EVENT } from "./CommandPalette";
import ThemeToggle from "./ThemeToggle";

const sectionIds = sections.map((s) => s.id); // stable reference for the hook

/**
 * Floating pill navbar.
 * - Gains a blurred background once you scroll past the top.
 * - The active link gets a highlight that SLIDES between links: every link
 *   renders the same `layoutId="nav-pill"` element when active, and Motion
 *   animates it from the old position to the new one automatically.
 * - On mobile the links collapse into a dropdown menu.
 * - Works on every route: on the home page section links are plain "#about"
 *   anchors (smooth scroll); elsewhere (e.g. /blog) they become "/#about"
 *   links that navigate home first. "Blog" is highlighted on any /blog URL.
 */
export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const onBlog = pathname.startsWith("/blog");
  const activeSection = useActiveSection(sectionIds);
  const active = onBlog ? "blog" : isHome ? activeSection : null;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openPalette = () => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));

  const links = [
    ...sections.map((s) => ({ id: s.id, label: s.label, href: isHome ? `#${s.id}` : `/#${s.id}` })),
    { id: "blog", label: "Blog", href: "/blog" },
  ];

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-3 z-50 px-3"
    >
      <nav
        aria-label="Main"
        className={`mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full border px-3 py-2 transition-all duration-500 ${
          scrolled ? "border-line bg-bg/70 shadow-lg shadow-black/5 backdrop-blur-xl" : "border-transparent"
        }`}
      >
        <NavLink href={isHome ? "#top" : "/"} className="flex items-center gap-2 rounded-full pl-1 pr-2" aria-label={isHome ? "Back to top" : "Home"}>
          <span className="grid size-8 place-items-center rounded-full bg-ink font-mono text-xs font-semibold text-bg">{profile.initials}</span>
          <span className="hidden text-sm font-medium sm:inline">{profile.shortName}</span>
        </NavLink>

        <ul className="hidden items-center lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <NavLink
                href={l.href}
                aria-current={active === l.id ? (l.id === "blog" ? "page" : "true") : undefined}
                className={`relative block rounded-full px-3.5 py-1.5 text-sm transition-colors ${active === l.id ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {active === l.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-ink/[0.07] dark:bg-white/[0.08]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openPalette}
            className="hidden items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-xs text-muted transition-colors hover:border-accent/50 hover:text-ink sm:flex"
            aria-label="Open command palette"
          >
            <Command className="size-3.5" /> K
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="grid size-9 place-items-center rounded-full border border-line lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            id="mobile-menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-5xl overflow-hidden rounded-3xl border border-line bg-bg/90 p-2 backdrop-blur-xl lg:hidden"
          >
            {links.map((l) => (
              <li key={l.id}>
                <NavLink
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-2xl px-4 py-3 text-base hover:bg-ink/5 hover:text-ink ${active === l.id ? "text-ink" : "text-muted"}`}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

/**
 * In-page anchors ("#about") stay plain <a> so the browser smooth-scrolls.
 * Route links ("/blog", "/#about") use next/link: client-side navigation
 * with prefetching, so changing page doesn't reload the whole site.
 */
function NavLink({ href, ...props }) {
  return href.startsWith("#") ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}
