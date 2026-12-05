# Interview guide: presenting this portfolio

How to talk about this project with confidence, plus the questions you're likely to get, with answers grounded in the actual code.

---

## The 30-second pitch

> "My portfolio is a Next.js App Router site built with React 19, Tailwind v4 and Motion. The page is fully prerendered, so it's fast and indexable, and only the interactive pieces ship JavaScript. I treated it as a product: there's an interactive canvas hero that pauses when it's off screen, a keyboard-driven command palette built on the ARIA combobox pattern, project cards that expand into case studies with shared-element transitions, flash-free theming, and a contact API with validation shared between client and server, a honeypot and rate limiting. All the content comes from one data file, so updating it never touches components."

## The 2-minute walkthrough (for a screen share)

1. **Hero.** Move the mouse over the particles. "It's one canvas, not DOM nodes. It pauses with an IntersectionObserver when you scroll away." Hover a letter of the name: "Each letter has three nested animation layers (entrance, an endless wave, and a hover spring), so they never fight over the same transform. The role line is a typewriter built as a small state machine."
2. **Press Ctrl+K.** Type "nakhsh", press Enter. "I built this palette from scratch: keyboard navigation, ARIA combobox, a custom event so any button can open it."
3. **Switch theme.** "The View Transitions API reveals the new theme in a circle from the click point. An inline script in the head sets the theme before first paint, so there's no flash."
4. **Projects.** Click a filter, then open a card. "Filtering uses FLIP layout animations; the card and the modal share a layoutId, so the card grows into the dialog. The modal traps focus and returns it on close."
5. **Contact.** Submit the empty form. "Validation is one function shared by the browser and the API route; the server never trusts the client."
6. **Blog.** Open a post, scroll so the table of contents follows, click Copy on a code block, then switch theme. "Posts are Markdown files. At build time a unified pipeline turns them into HTML and Shiki highlights the code in both themes at once, so switching theme is pure CSS."
7. **Open `src/data/portfolio.js` and `content/blog/`.** "Every word on the site lives in these two places."

---

## Likely questions and good answers

### Next.js and React

**Q: Why Next.js instead of plain React (Vite/CRA)?**
SEO and first paint. A plain React SPA sends an empty `<div>` and builds the page in the browser. Next.js prerenders real HTML at build time, and it gives me the Metadata API, OG-image generation, a sitemap and API routes in one framework. The build output shows the home page as `○ Static`.

**Q: What are Server Components? How did you decide what's a Client Component?**
Server Components render on the server and send zero JS. A Client Component (`"use client"`) is pre-rendered too, then hydrated so it can use state, effects and events. My rule: server by default, client only for interactivity. `About` is a server component that *renders* small client islands like `<Reveal>` and `<CountUp>`.

**Q: Can a Server Component import a Client Component? And the other way round?**
A server component can import and render a client component (that's what `About` does). A client component can't import a server component directly, but it can receive one as `children`/props. That's why `Providers` (client) wraps `{children}` that are server-rendered.

**Q: What is hydration? What's a hydration mismatch?**
React attaching event handlers and state to the server-rendered HTML. A mismatch happens when the browser's first render differs from the server HTML. I avoid it on purpose: the clock renders `--:--` on both sides and fills in the real time in `useEffect`. The theme attribute is the one *intentional* difference, which is why `<html>` has `suppressHydrationWarning`.

**Q: What's `cacheComponents` and how did it affect you?**
In Next.js 16, with `cacheComponents` on, prerendering fails if a component reads the current time or random numbers during render, because those values would be frozen into static HTML. So `Date` and `Math.random()` only run inside effects (footer clock, particle positions), and I left out the auto-updating copyright year.

**Q: Why `useSyncExternalStore` for the theme?**
The theme lives outside React: an inline script sets it before React exists, and several components change it. `useSyncExternalStore` is React's API for subscribing to external sources without tearing. I subscribe with a `MutationObserver` on the `data-theme` attribute.

**Q: Why didn't you store mouse position in state?**
Every `setState` re-renders. Mouse moves fire 60+ times a second. So the spotlight writes CSS variables, the magnetic button uses Motion values, and the canvas keeps the cursor in a local variable. React never re-renders on mouse move.

**Q: Why is `setState` in an effect flagged by your linter?**
It causes a second render right after the first. In the command palette I moved the reset (`setQuery("")`) into the event handler that opens the palette, which is where React recommends responding to events.

### CSS, animation and performance

**Q: How does the layout animation / card-to-modal transition work?**
Motion's `layout` and `layoutId` use the FLIP technique: measure the element's box before the change (First) and after (Last), apply a transform that makes it *look* like it's still in the old place (Invert), then animate the transform to zero (Play). Only transforms animate, so it's GPU-friendly. A shared `layoutId` on two different components (card and modal) makes Motion treat them as the same element.

**Q: How is the infinite marquee seamless?**
The list is rendered twice inside one track and the track translates from 0 to −50%. At −50% the second copy sits exactly where the first started, so the reset is invisible. It's pure CSS, with no JavaScript.

**Q: Why canvas for the hero? What's its complexity?**
About 100 points plus a line for each close pair would mean hundreds of DOM/SVG nodes updating every frame. Canvas is a single bitmap. The neighbour check is O(n²), about 6,000 distance checks per frame with 110 points, which is trivial. For thousands of points I'd use a spatial grid (bucket points by cell, only compare neighbouring cells) or WebGL.

**Q: How do you avoid wasting battery?**
The canvas loop stops when the hero is off screen (`IntersectionObserver`) and in background tabs (`visibilitychange`), the particle count scales with screen area, and `devicePixelRatio` is capped at 2.

**Q: How does theming avoid a flash of the wrong theme?**
A tiny inline script in `<head>` reads localStorage (or the OS preference) and sets `data-theme` *before* the first paint. CSS variables switch instantly. React-only theming would paint the default first, then flip after hydration.

**Q: Why Tailwind?**
Styles sit next to the markup, there's no class naming, and the CSS bundle only contains utilities I actually use. Theme colours are CSS variables exposed to Tailwind via `@theme`, so `bg-bg` and `text-accent` follow the active theme.

### Backend and security

**Q: Walk me through the contact API.**
JSON parse → honeypot → rate limit (3 per 10 minutes per IP) → shared validation → Resend API → status codes the client understands (200/400/429/503/502). The client falls back to `mailto:` on anything but success or validation errors.

**Q: Is the in-memory rate limiter good enough?**
For a portfolio, yes. Its limits: on serverless each instance has its own memory, and it resets on deploy, so a determined attacker could get around it. For production I'd use a shared store like Redis/Upstash with a sliding window, or the host's edge rate limiting.

**Q: Why validate on both client and server?**
Client validation is for user experience: instant feedback. Server validation is for security, because anyone can `curl` the endpoint. Sharing one function guarantees the rules match.

**Q: Any XSS concerns?**
React escapes everything it renders. The two places I use `dangerouslySetInnerHTML` are static: the theme script (my own string) and JSON-LD, where I escape `<` so content can't close the script tag. In the email body, user input is HTML-escaped.

**Q: Why the honeypot instead of a CAPTCHA?**
No friction for real users and no third-party script. It stops naive bots; if spam got through, I'd add Cloudflare Turnstile.

### The blog

**Q: How does the blog work?**
Each post is a Markdown file in `content/blog/` with YAML frontmatter (title, date, tags). `lib/blog.js` reads the folder with Node's `fs` and splits frontmatter from body with gray-matter. `generateStaticParams` returns one slug per file, so every post is prerendered at build time. `lib/markdown.js` runs a unified pipeline (remark → rehype → Shiki) to produce HTML plus a list of headings for the table of contents.

**Q: Why files in Git instead of a CMS or a database?**
For one author who's a developer, Git *is* a good CMS: version history, diffs and review for free, no extra service, no API keys, and the build stays fully static. The trade-off is that publishing needs a commit, which is fine for me. If non-developers needed to write, I'd add a headless CMS and trigger a rebuild with a webhook. The rendering code wouldn't change, only where the Markdown comes from.

**Q: What's remark/rehype? What's a syntax tree here?**
unified parses text into an AST: an **mdast** for Markdown, which `remark-rehype` converts to a **hast** for HTML. Plugins are functions that walk and transform the tree. I wrote two small ones myself: one collects h2/h3 headings for the table of contents, the other makes external links open safely in a new tab, lazy-loads images and adds a Copy button to code blocks.

**Q: You use `dangerouslySetInnerHTML` for the post. Isn't that an XSS risk?**
The HTML comes only from my own Markdown files at build time, and `remark-rehype` drops any raw HTML inside the Markdown by default, so the output only contains elements the pipeline itself creates. If posts came from untrusted users, I'd add `rehype-sanitize` with an allow-list.

**Q: Why `"use cache"` on `renderMarkdown`?**
With Next.js 16 Cache Components, async work during prerender has to be cached or wrapped in `<Suspense>`, otherwise the build fails. The Markdown pipeline is async (Shiki loads grammars). Caching it also means the page renders each post once. The Markdown string is the cache key, so editing a post invalidates it automatically.

**Q: How does code highlighting work in both themes without JavaScript?**
Shiki runs at build time and writes *both* themes' colours into each token as CSS variables (`--shiki-light`, `--shiki-dark`). One CSS rule picks the right variable based on `<html data-theme>`. No highlighting library is shipped to the browser, and theme switches are instant.

**Q: How does the table of contents know which heading you're reading?**
It reuses the navbar's `useActiveSection` hook: an IntersectionObserver whose root margin shrinks the viewport to a thin band in the middle of the screen. One subtle bug I hit: Next.js keeps recently visited pages in the DOM (hidden) for instant back/forward, so two posts can contain the same heading id at once. `getElementById` could return the hidden copy, so the hook observes *every* element with that id. Hidden ones never intersect.

**Q: How do the Copy buttons work?**
The buttons are added to the HTML at build time. In the browser, there's one click listener on the article that checks `e.target.closest("[data-copy-code]")`. That's **event delegation**: one listener for any number of buttons, nothing to attach per block.

**Q: How does this help with LinkedIn?**
Posts on my own domain build search ranking for my name, and I own the content. Each post has its own Open Graph image, so a shared link shows a proper title card. There's also an RSS feed and `BlogPosting` structured data. The `linkedin:` field links back to the LinkedIn discussion.

### Accessibility

**Q: How did you handle accessibility with this much animation?**
Animation is always on: that was a deliberate product decision (see Trade-offs below). Everything else: semantic landmarks, a skip link, a hidden real `<h1>` behind the letter animation, focus-trapped dialogs, the ARIA combobox in the palette, labelled form fields with `aria-invalid`/`aria-describedby`, and visible `:focus-visible` outlines.

---

## Trade-offs you can name (interviewers love this)

- **JavaScript over TypeScript:** faster for a small solo project; I'd switch for a team codebase.
- **Hand-built command palette instead of a library (cmdk):** more code to own, but no dependency and a chance to show the ARIA pattern.
- **Animations ignore the OS "reduce motion" setting:** motion is the core of this design, and many people turn Windows animation effects off for performance, which made the hero look broken. The cost is less comfort for motion-sensitive visitors. Reverting is one prop (`MotionConfig reducedMotion="user"`) plus a CSS media query, and the canvas already pauses off screen.
- **In-memory rate limit:** simple and good enough here; not shared across instances.
- **Markdown in Git instead of a CMS:** zero services and fully static, but publishing needs a commit and a rebuild. Plain Markdown instead of MDX: simpler and safer, but posts can't embed interactive React components (an easy switch later with `next-mdx-remote`).
- **No URL for the blog filters:** the selected tag lives in component state, not `?tag=`. Reading search params would make the page render per request (or need a Suspense boundary) and lose the fully static list.
- **Single page:** right for a portfolio. If case studies grew, I'd give each one its own route (`/projects/[slug]`) with `generateStaticParams`, so each could rank in search and have its own OG image.

## What I'd build next

1. Per-project pages at `/projects/[slug]` with screenshots and their own OG images.
2. TypeScript migration.
3. Playwright end-to-end tests (palette, modal, form) and a Lighthouse CI budget in GitHub Actions.
4. Blog extras: MDX for interactive demos inside posts, and a view counter or "likes" stored in a small database.
5. An "Ask my resume" chatbot built with RAG over my own projects, using the same technique as my freelance PDF chatbot.

---

## Being straightforward about how it was built

If you're asked about your process or tools, it's fine (and common now) to say you used AI-assisted tooling such as Cursor or Claude to speed up the build, as long as you can explain and change every part of it. That's what this guide and the code comments are for. Before an interview, try one small change yourself (add a project to the data file, change the accent colour, add a palette command) so the code feels like yours.
