# Nawas Raza: Portfolio

**Live: [nawas-raza.vercel.app](https://nawas-raza.vercel.app)** · [Blog](https://nawas-raza.vercel.app/blog)

Personal portfolio of **Muhammad Nawas Raza Gillani**, Full-Stack Developer (MERN, Next.js, Angular, AI/LLM applications).

The site is a project in its own right. It's built with the **Next.js App Router**, **React 19**, **Tailwind CSS v4** and **Motion**, and it includes:

- an interactive canvas particle hero,
- a ⌘K command palette,
- case-study modals that grow out of the card you click (shared-element transitions),
- light/dark theming with no flash on load and a circular reveal when you switch,
- a contact API with validation, a honeypot and rate limiting,
- a Markdown blog with syntax highlighting, a live table of contents, an RSS feed and a social image per post,
- a generated social-preview image and full SEO metadata.

---

## Quick start

Requirements: **Node.js 20+** (developed on Node 26) and npm.

```bash
npm install        # install dependencies
npm run dev        # dev server at http://localhost:3000 (hot reload)
npm run build      # production build (also checks the code compiles)
npm start          # serve the production build
npm run lint       # ESLint (Next.js + React Hooks rules)
```

Optional: copy `.env.example` to `.env.local` and fill it in (see [Environment variables](#environment-variables)).

---

## Updating the content

**All text lives in one file: [`src/data/portfolio.js`](src/data/portfolio.js).**
Change your summary, add a job, add a project or a skill there. No component needs to change.

| To change…                    | Edit                                                             |
| ----------------------------- | ---------------------------------------------------------------- |
| Name, roles, summary, about   | `profile` in `src/data/portfolio.js`                             |
| Jobs / education timeline     | `experience`                                                     |
| Projects and case studies     | `projects` (each has `story` and `pipeline`)                     |
| Skills                        | `skillGroups`, `learning`                                        |
| Headline numbers              | `stats`                                                          |
| Resume PDF                    | replace `public/resume/Nawas_Raza_Resume.pdf` (keep the name)    |
| Colours                       | CSS variables at the top of `src/app/globals.css`                |
| Blog posts                    | Markdown files in `content/blog/` (see below)                    |

---

## Writing a blog post

Every post is one Markdown file in [`content/blog/`](content/blog/). **The file name is the URL**: `content/blog/rag-in-production.md` becomes `/blog/rag-in-production`.

1. Copy [`content/blog/_TEMPLATE.md`](content/blog/_TEMPLATE.md) and rename the copy (lowercase, words joined by hyphens). It shows every supported feature.
2. Fill in the frontmatter at the top:
   ```yaml
   ---
   title: "How I cut our RAG chatbot's wrong answers in half"
   description: "One or two sentences for the list, Google and the LinkedIn preview."
   date: 2026-12-10
   tags: [AI, RAG]
   linkedin: "https://www.linkedin.com/posts/..."   # optional
   draft: true                                      # optional
   ---
   ```
3. Write the post below it in Markdown. `##` headings become the "On this page" menu.
4. `npm run dev` and open http://localhost:3000/blog to preview. Drafts show there with a "Draft" badge.
5. Remove `draft: true`, commit and push. The host rebuilds and the post is live, along with its own preview image, its RSS entry and its sitemap entry.

**From LinkedIn:** paste your post's text, add `##` headings and code blocks where they help, and set `linkedin:` to the post's URL so readers can join the discussion there. A good routine: publish the full version here first, then post a shorter version on LinkedIn with a link to it.

Files starting with `_` are ignored. Images go in `public/blog/` and are referenced as `![alt text](/blog/image.png)`.

---

## Project structure

```
src/
├── app/                        ← Next.js App Router (files here become routes)
│   ├── layout.js               root HTML shell: fonts, metadata, theme script, navbar/footer
│   ├── page.js                 home page: stacks the sections + JSON-LD
│   ├── globals.css             Tailwind import, theme variables, keyframes, article typography
│   ├── blog/page.js            /blog: post list with search and tag filters
│   ├── blog/[slug]/            /blog/<post>: the article page + its generated social image
│   ├── feed.xml/route.js       /feed.xml: RSS feed
│   ├── api/contact/route.js    POST /api/contact (contact form backend)
│   ├── opengraph-image.js      generates the 1200×630 social preview PNG
│   ├── sitemap.js / robots.js  /sitemap.xml and /robots.txt
│   ├── icon.svg                favicon
│   └── not-found.js            custom 404
├── components/
│   ├── layout/                 site chrome: Navbar, Footer, CommandPalette, ThemeToggle, ScrollProgress, Providers
│   ├── sections/               one file per page section: Hero, About, Experience, Projects, Skills, UnderTheHood, Writing, Contact
│   ├── blog/                   blog islands: BlogExplorer, ArticleBody, TableOfContents, ShareButtons
│   └── ui/                     reusable pieces: Reveal, SpotlightCard, MagneticButton, ParticleField, ProjectModal, …
├── data/portfolio.js           ALL site content (except blog posts)
├── hooks/                      useTheme, useActiveSection
└── lib/                        theme.js, contact.js (shared validation), site.js (site URL),
                                blog.js (reads posts), markdown.js (Markdown → HTML pipeline)
content/blog/                   blog posts, one Markdown file each
public/resume/                  the downloadable resume
docs/                           how and why everything is built
```

---

## Documentation

| Doc | What's in it |
| --- | --- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | The big picture: tech choices and why, server vs client components, data flow, theming, SEO, the contact API |
| [docs/FEATURES.md](docs/FEATURES.md) | Every feature and animation explained: which file it's in and how it works |
| [docs/INTERVIEW-GUIDE.md](docs/INTERVIEW-GUIDE.md) | How to present this project, likely interview questions with answers, trade-offs, what to improve next |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Putting it online (Vercel), custom domain, enabling the contact form email |

---

## Environment variables

| Variable | Needed? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | For production | Your real domain. Used in Open Graph tags, the sitemap and robots.txt. |
| `RESEND_API_KEY` | Optional | Enables the contact form to email you via [Resend](https://resend.com). |
| `CONTACT_TO_EMAIL` | Optional | Inbox that receives contact form messages. |
| `CONTACT_FROM_EMAIL` | Optional | Sender address on a domain verified in Resend. |

Without the email variables the form still works: it falls back to opening the visitor's email app with the message filled in.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components) |
| UI | React 19 |
| Styling | Tailwind CSS v4 + CSS custom properties |
| Animation | Motion (`motion/react`, formerly Framer Motion) + Canvas 2D + View Transitions API |
| Icons | lucide-react (+ hand-drawn inline SVG brand icons) |
| Fonts | Geist, Geist Mono, Instrument Serif via `next/font` (self-hosted at build time) |
| Blog | Markdown + gray-matter + unified (remark/rehype) + Shiki, all at build time |
| Email | Resend HTTP API (optional) |
| Hosting | Any Node host; Vercel recommended |
