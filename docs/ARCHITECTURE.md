# Architecture

This document explains **how the site is put together and why**. Read it top to bottom once and you'll be able to answer most "walk me through this project" questions.

---

## 1. Goals that drove the decisions

1. **A showcase in itself.** The site should demonstrate front-end engineering (animation, accessibility, performance), not just list skills.
2. **Fast and indexable.** Recruiters and Google should get real HTML instantly, not a blank page waiting for JavaScript.
3. **Easy to update.** Content changes should never mean touching components.
4. **Built on my actual stack.** React and Next.js are what I use for clients, so the portfolio uses them too.

---

## 2. Tech choices (and the alternatives I considered)

| Choice | Why | Alternative considered |
| --- | --- | --- |
| **Next.js (App Router)** | Server Components give real HTML for SEO and fast first paint; built-in metadata, OG-image generation, sitemap and API routes. One framework covers front end and back end. | Plain React + Vite: would need extra work for SEO and a separate backend for the form. |
| **JavaScript (not TypeScript)** | Small codebase, one developer, and JSDoc comments document the important function signatures. Migrating later is mechanical (rename to `.tsx`, add types). | TypeScript: worth it on bigger, team codebases (I use it at work with Angular). |
| **Tailwind CSS v4** | Styles sit next to the markup they affect; no naming of CSS classes; tiny CSS output because unused utilities are never generated. Theme colours are CSS variables, which Tailwind reads through `@theme`. | CSS Modules: fine, but slower to iterate on a design-heavy page. |
| **Motion** (`motion/react`) | Declarative animations, spring physics, scroll-linked values, and **layout animations** (shared-element transitions) that would take hundreds of lines by hand. | GSAP: powerful but imperative; CSS-only: can't do layout/shared-element animation. |
| **Canvas 2D** for the hero | ~100 moving points and their connecting lines would be hundreds of DOM nodes; one canvas is one paint. | SVG / DOM elements: too slow at 60fps. WebGL/Three.js: overkill for 2D dots. |
| **Resend over HTTP** for email | One `fetch` call, no SDK dependency, free tier. | Nodemailer + SMTP: more config, credentials to manage. |
| **Markdown files** for the blog | Posts live in Git next to the code: versioned, reviewable, no database or CMS account, free to host. Rendered to static HTML at build time. | A headless CMS (Sanity, Contentful): nicer editor, but another service, API keys and a webhook to rebuild. MDX: lets posts embed React components, which I don't need yet. |

---

## 3. Rendering model: Server vs Client Components

In the App Router **every component is a Server Component unless the file starts with `"use client"`**.

- **Server Components** render to HTML on the server (at build time here, because the page has no request-specific data). They send **zero JavaScript** to the browser.
- **Client Components** are also pre-rendered to HTML, *then* "hydrated" in the browser so they can use state, effects and event handlers.

The rule I followed: **keep components on the server unless they need interactivity**, and make the interactive parts small "islands".

| Server Components (no JS shipped) | Client Components (`"use client"`) |
| --- | --- |
| `app/layout.js`, `app/page.js` | `Hero` (scroll parallax), `Experience` (scroll-drawn line), `Projects` (filters + modal), `Contact` (form state), `UnderTheHood` (buttons) |
| `About`, `Skills`, `Writing`, `Footer`, `SectionHeading` | `Navbar`, `CommandPalette`, `ThemeToggle`, `ScrollProgress`, `Providers` |
| `blog/page.js`, `blog/[slug]/page.js` | Blog islands: `BlogExplorer` (search/filter), `ArticleBody` (copy buttons), `TableOfContents`, `ShareButtons` |
| `opengraph-image` (site + per post), `sitemap`, `robots`, `feed.xml`, `not-found` | UI pieces: `Reveal`, `SpotlightCard`, `MagneticButton`, `ParticleField`, `CountUp`, `LocalTime`, `Typewriter`, `PipelineDiagram`, `ProjectModal` |

Example: `About.jsx` is a Server Component, but it *renders* `<Reveal>` and `<CountUp>`, which are Client Components. The paragraph text arrives as plain HTML; only the animation wrappers hydrate.

### Build output

`npm run build` reports the home page, `/blog`, `/feed.xml` and every post as `○ (Static)`: they're fully prerendered at build time and served as static files. Each post's social image is `● (SSG)`. Only `/api/contact` is `ƒ (Dynamic)`, because it has to run on each request.

### Next.js 16 `cacheComponents` and "unstable values"

The project has `cacheComponents: true` in `next.config.mjs`. In this mode Next.js **refuses to prerender a component that reads the current time or a random number during render**, because that value would be frozen into the static HTML.

So:
- `LocalTime` (footer clock) reads `new Date()` **only inside `useEffect`**, and renders `--:--` on the server.
- `ParticleField` calls `Math.random()` **only inside `useEffect`**.
- The footer has no "© year", for the same reason.

That's a good detail to bring up in an interview: it shows I understand *when* code runs (build time vs server vs browser).

---

## 4. Data flow

```
src/data/portfolio.js   ──imports──►   section components   ──render──►   HTML
   (plain JS objects)                  (decide how it looks)
```

- Content is **plain data** (strings, arrays, objects). Even icons are stored as *names* (`"Bot"`), and `Skills.jsx` maps names to components. That keeps the data file free of JSX/imports and makes it easy to move to a CMS or JSON later.
- `sections` in the data file drives **both** the navbar links and the command palette's "Go to…" commands, so they can never get out of sync.
- `projects[].story` (problem → built → broke → solved → outcome) drives the case-study modal; `projects[].pipeline` drives the animated flow diagram.

There's no global state library. The only cross-component state is:
- **Theme**: lives in the DOM (`<html data-theme>`), read via `useTheme` (see §5).
- **"Open the command palette"**: a custom window event (`open-command-palette`) that the navbar and the "Under the hood" button dispatch. A context provider would also work; an event keeps the palette fully self-contained.

---

## 5. Theming system

```
                 ┌───────────── inline <script> in <head> (lib/theme.js → THEME_SCRIPT)
                 │   runs BEFORE first paint: localStorage → OS preference → "dark"
                 ▼
<html data-theme="dark|light">  ◄──── toggleTheme() (navbar button, palette, Under-the-hood)
                 │
     ┌───────────┴──────────────┐
     ▼                          ▼
CSS variables in globals.css    useTheme() hook (useSyncExternalStore + MutationObserver)
(--bg, --ink, --accent …)       → React components that need the value (ThemeToggle icon,
→ Tailwind classes bg-bg,         ParticleField colours)
  text-ink, text-accent…
```

Key points:
1. **No flash of the wrong theme.** React hydrates *after* the first paint, so a React-only theme would show dark, then flip to light. The tiny inline script sets the attribute synchronously before anything is drawn. `suppressHydrationWarning` on `<html>` tells React this attribute difference is expected.
2. **Single source of truth.** The attribute on `<html>` *is* the state. CSS reacts to it automatically; React subscribes to it with `useSyncExternalStore`, React's official API for reading external, mutable sources.
3. **Circular reveal.** `toggleTheme()` uses `document.startViewTransition()`: the browser snapshots the old page, we swap the theme, and then we animate a `clip-path: circle()` on the new snapshot, growing from the click point. Browsers without the API get an instant switch.

---

## 6. Contact form: request lifecycle

```
Browser (Contact.jsx)                         Server (app/api/contact/route.js)
─────────────────────                         ─────────────────────────────────
validateContact(values)  ← same function →    validateContact(body)
   │ errors? show inline, stop
   ▼
fetch POST /api/contact  ───────────────────► 1. parse JSON            → 400 if invalid
                                              2. honeypot filled?      → 200, silently dropped
                                              3. rate limit (3 / 10min / IP) → 429
                                              4. validate              → 400 + field errors
                                              5. no RESEND_API_KEY?    → 503
                                              6. fetch Resend API      → 502 on failure
                                              7.                       → 200 { ok: true }
   ◄──────────────────────────────────────────
200 → success animation
400 → show the server's field errors
anything else → open mailto: with the message pre-filled (never lose the message)
```

- **Shared validation** (`lib/contact.js`) means identical rules and messages on both sides. The server re-validates because the client can't be trusted.
- **Honeypot**: an off-screen input named `company`. Humans never see it; naive bots fill every field. The server returns 200 so the bot doesn't retry.
- **Rate limiting** is an in-memory `Map` of IP → timestamps. It's honest about its limits: on serverless hosting each instance has its own memory and it resets on deploy. For production scale I'd use Redis (e.g. Upstash).
- **HTML escaping** of user input before it goes into the email body prevents HTML injection into my inbox.
- `reply_to` is the visitor's address, so hitting "Reply" answers them directly.

---

## 7. Blog: Markdown files to static pages

```
content/blog/my-post.md
   │  (frontmatter + Markdown)
   ▼
lib/blog.js            fs.readdirSync / readFileSync → gray-matter splits frontmatter from body
   │                   validates title/date, normalises dates, word count → reading time,
   │                   hides drafts in production, sorts newest first
   ├──► getPostSummaries()  (no bodies) → /blog list, home "Writing" section, command palette,
   │                                       sitemap, RSS feed, prev/next links
   └──► getPost(slug).content
            ▼
lib/markdown.js        renderMarkdown()  ← "use cache"
   remark-parse → remark-gfm → remark-rehype → rehype-slug → collectHeadings (mine)
   → rehype-autolink-headings → rehype-pretty-code (Shiki) → enhanceElements (mine) → rehype-stringify
            ▼
{ html, headings }  → app/blog/[slug]/page.js → <ArticleBody html> + <TableOfContents headings>
```

Key decisions:

1. **The file name is the slug.** `generateStaticParams()` returns one `{ slug }` per file, so every post is prerendered at build time. `getPost(slug)` looks the slug up in the list of files; it never builds a path from the URL, so `/blog/../../secret` can't read arbitrary files.
2. **Cache Components rules.** Reading files *synchronously* is fine during prerender. The Markdown pipeline is *async* (Shiki loads grammars), and Next.js 16 requires async work during prerender to be cached or wrapped in `<Suspense>`. So `renderMarkdown` is a `"use cache"` function with `cacheLife("max")`. Its argument (the Markdown text) is the cache key, so editing a post re-renders it.
3. **An empty blog still builds.** With Cache Components, `generateStaticParams` must return at least one entry, so with zero posts it returns a placeholder slug that calls `notFound()`.
4. **Safety.** `remark-rehype` drops raw HTML written inside Markdown by default, so the generated HTML only contains elements the pipeline creates. That's why injecting it with `dangerouslySetInnerHTML` in `ArticleBody` is safe.
5. **Zero client cost for highlighting.** Shiki runs at build time and writes both themes' colours into each token as CSS variables (`--shiki-light`, `--shiki-dark`). CSS picks one based on `data-theme`, so switching theme needs no JavaScript and no re-render.
6. **Drafts.** `draft: true` posts appear in `npm run dev` (with a badge) and are filtered out when `NODE_ENV` is `production`.
7. **Server → client boundary.** `lib/blog.js` uses Node's `fs`, so Client Components can't import it. Server Components read the posts and pass plain data down as props: the layout gives the command palette titles and tags only, and `/blog` gives `BlogExplorer` metadata without the post bodies.
8. **Next.js keeps visited pages in the DOM, hidden**, for instant back/forward. Two posts can therefore both contain `id="the-takeaways"` at once, so `useActiveSection` observes *every* element with a given id; the hidden copies never intersect the viewport.

Distribution: `/feed.xml` (RSS 2.0) is a GET Route Handler that only reads files, so it's prerendered too. Each post has its own Open Graph image (`blog/[slug]/opengraph-image.js`), `BlogPosting` JSON-LD, `og:type=article` metadata and a sitemap entry with `lastModified`.

---

## 8. SEO and sharing

| What | Where | Result |
| --- | --- | --- |
| Title, description, keywords, canonical | `metadata` export in `app/layout.js` | `<title>`, `<meta>` tags |
| Open Graph + Twitter card | same `metadata` + `app/opengraph-image.js` | Rich link previews on LinkedIn, Slack, WhatsApp, X |
| Social image | `opengraph-image.js` uses `ImageResponse` from `next/og` | A PNG generated from JSX **at build time** |
| Structured data | JSON-LD `Person` in `app/page.js`; `BlogPosting` on each post | Helps search engines understand who the page is about, and show post dates and authors |
| Crawling | `app/sitemap.js` (includes every post), `app/robots.js` | `/sitemap.xml`, `/robots.txt` |
| Feed | `app/feed.xml/route.js`, linked from `<head>` via `alternates.types` | Feed readers discover `/feed.xml` automatically |
| Per-post previews | `app/blog/[slug]/opengraph-image.js` | Each shared post shows its own title card |
| Absolute URLs | `lib/site.js` reads `NEXT_PUBLIC_SITE_URL` | Correct links once deployed |

Because the page is statically prerendered, crawlers get all the text without running JavaScript.

---

## 9. Accessibility

- Semantic landmarks: `header`/`nav`/`main`/`section`/`footer`, one `h1`, ordered headings.
- **Skip to content** link (first Tab press).
- The animated name in the hero is `aria-hidden`; a visually hidden (`sr-only`) `h1` carries the real text, so screen readers don't spell it letter by letter.
- Dialogs (case study, command palette) use `role="dialog"` and `aria-modal`, close on Esc, lock page scroll and restore focus. The case-study modal also traps Tab focus.
- The command palette follows the ARIA **combobox/listbox** pattern with `aria-activedescendant`.
- Form fields have labels, `aria-invalid` and `aria-describedby` that point to their error messages.
- The typewriter's text is `aria-hidden`, with an `sr-only` list of all the roles, so screen readers don't announce every keystroke.
- **Motion is always on** (a deliberate decision). `Providers.jsx` sets `MotionConfig reducedMotion="never"`, and there are no reduced-motion CSS rules, so the site animates even when the OS asks for reduced motion. Animation is the core of this portfolio's design, and an OS-level "Animation effects: off" (often set for performance) made the hero look broken. The trade-off is that visitors with vestibular sensitivity get the full motion. To respect the OS again: change that one prop to `"user"` and restore a `@media (prefers-reduced-motion: reduce)` block in `globals.css`.
- `:focus-visible` outlines for keyboard users only.
- Blog: one `h1` per post, headings in order, a labelled "On this page" `nav` whose current item has `aria-current="location"`, tag filters as `aria-pressed` toggle buttons, a live region announcing how many posts match a search, and icon-only share buttons with `aria-label`s.

---

## 10. Performance notes

- Static prerendering, so HTML comes straight from the CDN.
- Fonts are self-hosted by `next/font`, so there's no request to Google and no layout shift.
- Mouse-driven effects (spotlight, magnetic buttons, canvas cursor) write to **CSS variables, refs or Motion values**, never React state, so moving the mouse never re-renders React.
- Animations use `transform` and `opacity` (GPU-composited), not `top`/`left`/`width`.
- The canvas pauses when off screen (`IntersectionObserver`) or when the tab is hidden, caps its particle count and caps `devicePixelRatio` at 2.
- Scroll-based logic uses `IntersectionObserver` / Motion's `useScroll` instead of raw scroll listeners (the navbar's single passive listener is the exception, and it only sets a boolean).
- The skills marquee is pure CSS: zero JavaScript.
- Blog posts are static HTML. The Markdown and highlighting libraries run only at build time, and code-block "Copy" buttons share one delegated click listener per article.
