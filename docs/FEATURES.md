# Features: what each one does and how it works

One entry per feature: **where it lives**, **how it works**, and **the concept behind it** (the word to use in an interview).

---

## Site chrome

### Floating navbar with a sliding highlight
**File:** `src/components/layout/Navbar.jsx`, `src/hooks/useActiveSection.js`

- `useActiveSection` creates one `IntersectionObserver` with `rootMargin: "-45% 0px -50% 0px"`. That shrinks the "viewport" to a thin band across the middle of the screen; whichever section crosses the band is the active one.
- The active link renders a `<motion.span layoutId="nav-pill">`. Because only one element with that `layoutId` exists at a time, Motion animates it from the old link's position to the new one. **Concept: shared layout animation.**
- After 24px of scrolling, the bar gets a blurred background (`backdrop-blur`).
- On mobile the links collapse into an animated dropdown (`AnimatePresence` handles the exit animation). The button has `aria-expanded` and `aria-controls`.

### Scroll progress bar
**File:** `src/components/layout/ScrollProgress.jsx`

`useScroll()` → `scrollYProgress` (0 → 1) → `useSpring` for smoothing → `style={{ scaleX }}` on a full-width bar with `origin-left`. Scaling is a GPU transform, so it costs no layout work.

### ⌘K / Ctrl+K command palette
**File:** `src/components/layout/CommandPalette.jsx`

- **Commands** are built from the data file: sections ("Go to…"), projects (open the live site or repo), actions (copy email, download resume, toggle theme) and social links.
- **Search:** the query is split into words; a command matches if *every* word appears in its label, group or hint. Simple, predictable, no library.
- **Keyboard:** ↑/↓ move a highlight, Enter runs, Esc closes. Focus stays in the input the whole time; the highlighted row is announced through `aria-activedescendant`. **Concept: ARIA combobox pattern.**
- **Opening:** a global `keydown` listener for Ctrl/⌘+K, plus a custom window event (`OPEN_PALETTE_EVENT`) so any button can open it without shared state.
- The highlight slides between rows with `layoutId="palette-highlight"`.
- State is reset in the *event handler* that opens the palette, not in an effect. React's lint rules flag `setState` inside effects because it causes an extra render.
- Opening it locks page scroll; closing it returns focus to whatever opened it.

### Theme toggle with circular reveal
**Files:** `src/lib/theme.js`, `src/hooks/useTheme.js`, `src/components/layout/ThemeToggle.jsx`

See ARCHITECTURE.md §5. In short: an inline script prevents the flash, the `<html data-theme>` attribute is the single source of truth, `useSyncExternalStore` keeps React in sync, and `document.startViewTransition()` with a `clip-path: circle()` animation grows the new theme from the click point.

### Footer live clock
**File:** `src/components/ui/LocalTime.jsx`

`Intl.DateTimeFormat` with `timeZone: "Asia/Karachi"` shows Pakistan time to a visitor anywhere. It updates every 15 seconds. The time is read only in `useEffect`, because Next.js `cacheComponents` forbids reading the time during prerender.

---

## Sections

### Hero
**Files:** `src/components/sections/Hero.jsx`, `src/components/ui/ParticleField.jsx`, `Typewriter.jsx`, `MagneticButton.jsx`

**The animated name.** Every letter is built from **three nested layers**, each owning one animation. Two animations on the *same* element would fight over its `transform`; nesting gives each its own.

1. **Outer layer: endless wave.** Animates `y: 0 → -0.07em → 0` forever (`repeat: Infinity`, `repeatDelay: 2.4s`). Each letter's start is delayed by `n × 0.09s` (`n` = its position in the name), so the bump travels left to right like a wave.
2. **Middle layer: hover pop.** `whileHover={{ y, scale: 1.08, rotate: ±6° }}` with a bouncy spring (low damping). Even letters tilt one way and odd letters the other.
3. **Inner layer: entrance.** An `overflow-hidden` span acts as a mask; the letter inside starts at `y: 110%` (hidden below it) and slides to `0%`, delayed `0.3s + n × 0.035s`, so letters arrive 35ms apart. **Concept: staggering.**

The whole name is `aria-hidden`; a `sr-only` `<h1>` holds the real text, so screen readers don't spell it out letter by letter.

**Flowing gradient on "Raza"** (`.text-gradient-flow` in `globals.css`): the gradient is 3× wider than each letter (`background-size: 300%`) and its `background-position` slides back and forth in a CSS keyframe loop. Each letter gets a different **negative** `animation-delay`. A negative delay starts the animation part-way through, so the letters are out of phase and the colour appears to ripple across the word.

**Interactive particle field** (`ParticleField.jsx`):
1. On mount (and on resize via `ResizeObserver`) the canvas is sized to its box × `devicePixelRatio` (capped at 2), and `area / 14000` particles (max 110) get random positions and velocities.
2. Every frame (`requestAnimationFrame`): move each particle, wrap it around the edges, and push it gently away from the cursor if it's within 180px.
3. Draw a line between every pair closer than 130px, with opacity `1 − distance/130`, so lines fade in as points approach. That's O(n²), fine for ≤110 points (about 6,000 checks per frame).
4. Draw lines from nearby particles to the cursor in the accent colour.
5. **Pausing:** an `IntersectionObserver` stops the loop when the hero is off screen; `visibilitychange` stops it in background tabs.
6. **Theme-aware:** colours come from CSS variables via `getComputedStyle`. The effect depends on `theme`, so it re-initialises with new colours when the theme changes.
7. Cursor position lives in a plain object inside the effect, never in React state.

**Typewriter role line** (`Typewriter.jsx`). It types a role, holds it for 1.6s, deletes it backwards, waits 0.4s, then types the next role, looping forever. It's a **state machine** with three phases (`typing → pausing → deleting → typing`) stored in state alongside `index` (which role) and `text` (what's visible).
- One `useEffect` depends on `text`/`phase`/`index`. Each run schedules exactly **one** `setTimeout` for the next step, and its cleanup clears that timer. So there's never more than one timer alive, and nothing leaks on unmount.
- Typing waits `70ms + random(0–40ms)` per character so it feels human; deleting is a steady 35ms. (The random jitter is read inside the effect, which `cacheComponents` allows.)
- The caret is a thin bar with a CSS `step-end` blink (on/off, no fade), like a real terminal.
- **Accessibility:** the typed text is `aria-hidden`, and a `sr-only` span lists all the roles. Otherwise screen readers would announce every keystroke.

**Magnetic buttons.** `MagneticButton` measures the cursor's offset from the button's centre and sets `x`/`y` motion values to 30% of it; `useSpring` makes the movement springy. On leave the values reset to 0 and the spring pulls the button back.

**Parallax exit.** `useScroll({ target: heroRef, offset: ["start start", "end start"] })` gives the hero's own scroll progress; `useTransform` maps it to `y: 0 → 160px` and `opacity: 1 → 0`.

### About
**Files:** `src/components/sections/About.jsx`, `ui/CountUp.jsx`, `ui/SpotlightCard.jsx`

- A Server Component: the paragraphs are plain HTML.
- **Count-up stats:** `useInView` (once) triggers Motion's `animate(0, value)`; `onUpdate` writes straight into the element's `textContent`, so no React re-renders. The server HTML already contains the final number, so crawlers and no-JS users see correct values.
- **Spotlight card:** see "UI building blocks" below.

### Experience timeline
**File:** `src/components/sections/Experience.jsx`

- The vertical line is two layers: a static grey track and a gradient fill whose `scaleY` follows `useScroll({ target: listRef, offset: ["start 60%", "end 60%"] })`. The line "draws" as you read down the list.
- The current job's node has a pulsing ring (`animate-pulse-ring`, a CSS keyframe).
- On wide screens the dates sit in a left gutter (absolute positioning); on mobile they stack above the title.

### Projects + case-study modal
**Files:** `src/components/sections/Projects.jsx`, `ui/ProjectModal.jsx`, `ui/PipelineDiagram.jsx`

- **Filter tabs** come from the unique project categories; the active background slides between them (`layoutId="filter-pill"`).
- **Animated filtering:** each card is a `motion.li` with `layout`. When the list changes, Motion measures every card's old and new position and animates the difference. **Concept: the FLIP technique (First, Last, Invert, Play).** `AnimatePresence mode="popLayout"` lets removed cards animate out while the others are already moving.
- **Card → modal:** the card (`motion.article`) and the modal panel share `layoutId={"card-" + slug}`. When the modal mounts, Motion animates from the card's box to the modal's box, so the card appears to expand. **Concept: shared-element transition.**
- **Modal behaviour:** Esc and backdrop click close it; body scroll is locked; focus moves to the close button and Tab is trapped inside; on close, focus returns to the card. That last step only happens if nothing else has taken focus, which fixed a real bug where the closing modal stole focus from a freshly opened command palette.
- **Pipeline diagram:** steps pop in with a staggered spring; between them a small gradient "packet" loops along each connector (`x: -100% → 200%`, repeat forever) to suggest data flowing.
- Each case study follows **Problem → Built → Broke → Solved → Outcome**, straight from the resume.

### Skills
**File:** `src/components/sections/Skills.jsx`

- Grid of `SpotlightCard`s, one per skill group.
- **Infinite marquee in pure CSS:** the list is rendered twice in a row inside a `w-max` flex track; the track animates `translateX(0 → -50%)` forever. At −50% the second copy is exactly where the first started, so the loop is seamless. The second copy is `aria-hidden`. A CSS `mask-image` fades the edges, and hovering pauses it (`animation-play-state: paused`). Speed: one copy of the list is about 7,500px wide and a loop takes 120s, so it moves at roughly 60px per second, slow enough to read.

### Under the hood
**File:** `src/components/sections/UnderTheHood.jsx`

The portfolio describing its own engineering, with "Try it" buttons that open the command palette and switch theme. Interviewers can see the features and click them right there.

### Writing (latest posts on the home page)
**File:** `src/components/sections/Writing.jsx`

A Server Component that shows the three newest posts as `SpotlightCard`s with an "All posts" link. It reads the posts at build time and returns `null` when there are none, so the section disappears instead of showing an empty box.

### Contact
**Files:** `src/components/sections/Contact.jsx`, `src/lib/contact.js`, `src/app/api/contact/route.js`

- The form is a small state machine: `idle → sending → sent | error`.
- Client-side validation with the shared validator; errors animate in under each field and are linked with `aria-describedby`.
- Success swaps the form for an animated check (`AnimatePresence mode="wait"`).
- Failure falls back to `mailto:` with the subject and body pre-filled.
- "Copy email" uses the Clipboard API, with a `mailto:` fallback if it isn't allowed.
- Full server flow: ARCHITECTURE.md §6.

---

## Blog

How posts get from Markdown to HTML is in ARCHITECTURE.md §7. This section covers what the visitor sees.

### Blog index (`/blog`)
**Files:** `src/app/blog/page.js`, `src/components/blog/BlogExplorer.jsx`

- **Tag filters** are built from the posts' tags, most-used first. The active tag's background slides between buttons (`layoutId="tag-pill"`), the same trick as the project filters. They're toggle buttons with `aria-pressed`.
- **Search** matches every typed word against the title, description and tags, the same approach as the command palette. A visually hidden `role="status"` line announces "2 posts shown" to screen readers.
- **Animated list:** rows are `motion.li` with `layout`, inside `AnimatePresence mode="popLayout"`, so filtering animates (FLIP). `initial={false}` stops rows animating on first load.
- Each row is one big link. On hover a soft wash fades in, the title turns accent and the arrow rotates from → to ↗.
- **Empty state** with a "Show all posts" reset.
- The page passes only metadata to the client component, never the post bodies, so the island stays small. The full list is already in the server HTML for search engines.

### Post page (`/blog/[slug]`)
**Files:** `src/app/blog/[slug]/page.js`, `src/components/blog/*`

- **Header:** "All posts" back link, tags, title, description, author, date, "updated" date if set, reading time (words ÷ 220, rounded), a "Discuss on LinkedIn" link if the post has `linkedin:` set, and share buttons.
- **Article typography** (`.article` in `globals.css`): a 68-character measure for comfortable reading, block spacing with `> * + *`, accent list markers, blockquotes as large serif pull quotes, headings that show a `#` on hover (they link to themselves, so you can share a section), and tables that scroll sideways on phones.
- **Code blocks:** highlighted by Shiki at build time, in light and dark at once (see ARCHITECTURE.md §7). Optional file-name tab (` ```js title="x.js" `) and highlighted lines (` ```js {2-3} `).
- **Copy button:** the Markdown pipeline adds a `<button data-copy-code>` to every code block at build time. In the browser, `ArticleBody` attaches **one** click listener to the whole article and checks whether a copy button was clicked. **Concept: event delegation.** It copies the code's `textContent` (the exact source), shows "Copied" for 1.6s, and clears its timers on unmount.
- **Table of contents** (desktop, sticky): the h2/h3 headings collected while building the HTML. It reuses the navbar's `useActiveSection` hook to highlight the heading you're reading, and the accent bar slides between items (`layoutId="toc-marker"`).
- **Share buttons:** copy link (Clipboard API, with a `prompt()` fallback), plus LinkedIn and X share links. They're plain URLs with the post URL encoded in the query string, so no third-party scripts load.
- **Footer:** "Thanks for reading" with a LinkedIn or contact link, and previous/next post cards.
- **Reading progress:** the site-wide scroll progress bar at the top already tracks the article.
- **Layout gotcha I fixed:** a grid column's minimum width is its widest content by default, so a long code line pushed the article off phone screens. The column uses `minmax(0, 1fr)` at every size, so the code block scrolls inside its own box instead.

### Feeds, previews and navigation
- **`/feed.xml`**: RSS 2.0 with every post (title, link, date, description, tags), XML-escaped. It's linked from every page's `<head>`, so feed readers find it automatically.
- **Per-post social image** (`blog/[slug]/opengraph-image.js`): the post title, tags, author and date on the site's dark gradient, generated as a PNG at build time. The font size steps down for long titles.
- **Navbar:** "Blog" link; on non-home pages the section links become `/#about` etc. and use `next/link`, so they navigate home without a full reload. The highlight pill sits on "Blog" on any `/blog` URL.
- **Command palette:** a "Go to Blog" command plus one command per post (searchable by title or tag). On a blog page, "Go to Projects" navigates home first instead of changing the hash.
- **Footer:** Blog and RSS links.

---

## UI building blocks (`src/components/ui/`)

| Component | What it does | How |
| --- | --- | --- |
| `Reveal` | Fade + lift into view once | `whileInView` (IntersectionObserver), `viewport={{ once: true, amount: 0.25 }}` |
| `SectionHeading` | "01 — About" eyebrow + big title with an italic serif accent | Server Component wrapping `Reveal` |
| `SpotlightCard` | Soft glow follows the cursor | `pointermove` writes `--x`/`--y` CSS variables; a `radial-gradient(… at var(--x) var(--y))` in `::before` reads them. No React state. |
| `MagneticButton` | Button drifts toward the cursor | Motion values + springs |
| `ParticleField` | Canvas constellation | See Hero |
| `Typewriter` | Type, delete, retype loop | `setTimeout` state machine in one effect |
| `CountUp` | Animated number | `useInView` + `animate()` writing to the DOM |
| `PipelineDiagram` | Animated step flow | Staggered variants + looping gradient packets |
| `ProjectModal` | Case-study dialog | Shared `layoutId`, focus trap, scroll lock |
| `LocalTime` | Live clock | `Intl.DateTimeFormat` in an effect |
| `BrandIcons` | GitHub / LinkedIn logos | Inline SVG (lucide removed brand icons) |

---

## Global visual touches (`src/app/globals.css`)

- **Engineering-paper grid** background (`.bg-grid`): two 1px `linear-gradient`s.
- **Film grain** (`.grain::after`): an inline SVG `feTurbulence` noise texture at 3.5% opacity, so no image file is requested.
- **Gradient text** (`.text-gradient`): `background-clip: text`.
- **Fonts:** Geist (UI), Geist Mono (labels, code feel), Instrument Serif italic (accent words). The contrast between a geometric sans and an editorial serif is the core of the visual identity.
- `scroll-padding-top` keeps anchored sections from hiding under the fixed navbar.
- `overflow-x: clip` on `body` stops decorative glows from causing sideways scroll on phones.
