/**
 * SINGLE SOURCE OF TRUTH FOR SITE CONTENT
 * ---------------------------------------
 * Every piece of text on the site (name, roles, jobs, projects, skills, links)
 * comes from this file. Components only decide how it looks.
 * To update the portfolio, edit this file — no component needs to change.
 */

export const profile = {
  name: "Muhammad Nawas Raza Gillani",
  shortName: "Nawas Raza",
  initials: "NR",
  title: "Full-Stack Developer · AI / LLM Applications",
  roles: [
    "Full-Stack Developer",
    "MERN & Next.js Engineer",
    "Angular in production",
    "RAG & LLM app builder",
  ],
  location: "Islamabad, Pakistan",
  timezone: "Asia/Karachi", // used by the live clock in the footer
  timezoneLabel: "PKT · GMT+5",
  availability: "Open to remote roles",
  email: "nawasatwork@gmail.com",
  resume: "/resume/Nawas_Raza_Resume.pdf",
  summary:
    "I ship production software end to end: MERN and Next.js applications for live clients, enterprise Angular at Auxilio Tech, and applied-AI features on the OpenAI API with retrieval-augmented generation over client documents.",
  about: [
    "I'm a full-stack developer with a BSc in Computer Science from SZABIST Islamabad (2026). I like owning a product from the first schema to the last DNS record, and most of what I've built is running in production for real clients today.",
    "By day I build enterprise Angular applications at Auxilio Tech, where a three-month internship turned into a full-time role. Outside of that, I take freelance work that usually ends up somewhere between web apps, automation and AI: grounding chatbots in a client's PDFs, syncing a legacy AS400 ERP into a WooCommerce store, or turning hours of finance podcasts into Persian summaries.",
    "I'm looking for full-stack, AI or applied-AI engineering roles where shipping matters.",
  ],
};

export const socials = [
  { label: "GitHub", href: "https://github.com/nawasatwork", handle: "nawasatwork" },
  { label: "LinkedIn", href: "https://linkedin.com/in/nawas-raza", handle: "in/nawas-raza" },
  { label: "Email", href: "mailto:nawasatwork@gmail.com", handle: "nawasatwork@gmail.com" },
];

/** Headline numbers. Each one is backed by a line on the resume. */
export const stats = [
  { value: 4, suffix: "", label: "Live production sites shipped" },
  { value: 3, suffix: "", label: "Freelance AI & automation builds" },
  { value: 5, suffix: "★", label: "Client ratings on freelance work" },
  { value: 3, suffix: " mo", label: "Intern to full-time at Auxilio" },
];

export const experience = [
  {
    role: "Full-Stack Developer",
    company: "Auxilio Tech",
    location: "Islamabad, Pakistan",
    period: "Jan 2026 — Present",
    current: true,
    points: [
      "Develop and maintain enterprise web applications in Angular, TypeScript, JavaScript, SQL, HTML and CSS within a production engineering team.",
      "Ship product features on schedule alongside cross-functional engineering and QA.",
      "Promoted from a three-month internship to full-time on delivery performance.",
    ],
    stack: ["Angular", "TypeScript", "NG-Zorro", "SQL"],
  },
  {
    role: "Web Developer (Frontend), Intern",
    company: "Quantum Media Labs",
    location: null,
    period: "2025 · 3 months",
    points: [
      "Built and customized client websites across service and e-commerce verticals, owning the frontend from build through deployment.",
      "Shipped two live production sites: autotroop.us (towing services) and tamiratico.com (road-project services).",
    ],
    stack: ["HTML", "CSS", "JavaScript", "Deployment"],
    links: [
      { label: "autotroop.us", href: "https://autotroop.us" },
      { label: "tamiratico.com", href: "https://tamiratico.com" },
    ],
  },
  {
    role: "BSc Computer Science",
    company: "SZABIST Islamabad",
    location: "Islamabad, Pakistan",
    period: "2022 — 2026",
    education: true,
    points: ["Graduated in 2026 while already working as a developer."],
    stack: [],
  },
];

/**
 * Projects. `story` follows the resume's Problem → Broke → Solved format,
 * which is also a good way to talk about each project in an interview.
 * `pipeline` drives the animated flow diagram in the case-study modal.
 */
export const projects = [
  {
    slug: "as400-woocommerce-sync",
    title: "Automated Product Catalogue Sync",
    tagline: "A legacy AS400 ERP, synced into a live WooCommerce tyre store every hour, unattended.",
    category: "Automation",
    type: "Freelance · 5★ rating",
    featured: true,
    stack: ["Python", "pandas", "WooCommerce REST API", "FTP", "cron"],
    links: [{ label: "GitHub repo", href: "https://github.com/nawasatwork/as400-woocommerce-sync" }],
    story: {
      problem:
        "Manual ERP-to-shop imports didn't scale across thousands of SKUs and drifted out of date without anyone noticing.",
      built:
        "An unattended Python engine: FTP ingest of the ERP export, a 26-column parser, SKU matching, then a diffed create / update / skip against the live store, run hourly by cron.",
      broke:
        "Serial REST calls overran the sync window, the API answered with HTTP 429s, duplicate SKUs appeared, and storefront filters went stale.",
      solved:
        "Thread-pooled, batched writes with retry and exponential backoff; de-duplication before every write; and a resumable MD5 state file so a crashed run continues where it stopped.",
      outcome: "Replaced manual catalogue updates with an hourly job. 5-star client rating.",
    },
    pipeline: ["FTP ingest", "Parse 26 cols", "Match SKUs", "Diff vs live", "Batched writes", "MD5 state"],
  },
  {
    slug: "finance-podcast-intelligence",
    title: "Finance Podcast Intelligence Dashboard",
    tagline: "Finance podcasts in, Persian summaries out: transcribed, summarized and translated by AI.",
    category: "AI",
    type: "Freelance · 5★ rating",
    featured: true,
    stack: ["Python", "Flask", "SQLite", "OpenAI Whisper", "GPT", "YouTube Data API"],
    links: [{ label: "GitHub repo", href: "https://github.com/nawasatwork/finance-content-pipeline" }],
    story: {
      problem:
        "Curating finance podcasts by hand took hours per episode.",
      built:
        "A self-hosted Flask pipeline that ingests podcasts and YouTube channels, transcribes them with Whisper, summarizes with GPT and translates to Persian, served through a dashboard and a REST API.",
      broke:
        "Whisper's 25 MB upload cap, GPT summaries cut off mid-sentence, and garbled left-to-right Persian output.",
      solved:
        "pydub chunk-and-join transcription, hierarchical map-reduce summarization, and Persian text clean-up with forced right-to-left rendering.",
      outcome: "Hours of manual work collapsed into a roughly four-click batch job. 5-star client rating.",
    },
    pipeline: ["Ingest feeds", "Chunk audio", "Whisper", "Map-reduce GPT", "Persian + RTL", "Dashboard"],
  },
  {
    slug: "pdf-rag-chatbot",
    title: "LLM-Powered PDF Knowledge Base Chatbot",
    tagline: "A production chatbot that answers visitors from a client's own PDFs, not from guesswork.",
    category: "AI",
    type: "Freelance",
    featured: true,
    stack: ["OpenAI API", "Embeddings", "Vector search", "RAG", "Prompt design"],
    links: [],
    story: {
      problem:
        "The client wanted visitors' questions answered from their own documents, and a generic chatbot would make things up.",
      built:
        "A retrieval-augmented generation pipeline: PDFs are chunked, embedded and indexed; each question retrieves the most relevant chunks, which are passed to the model as context.",
      broke:
        "Answers are only as good as what retrieval returns, and loose prompts let the model drift away from the source.",
      solved:
        "Designed the chunking, retrieval and prompt structure together so answers stay grounded in the source documents and aware of context.",
      outcome: "Running in production, answering visitor questions from the client's knowledge base.",
    },
    pipeline: ["PDFs", "Chunk", "Embed", "Retrieve top-k", "Grounded prompt", "Answer"],
  },
  {
    slug: "nakhsh",
    title: "Nakhsh — Boutique E-Commerce",
    tagline: "A full MERN store for a boutique brand, built and deployed by one developer: me.",
    category: "Web",
    type: "Live site · Sole developer",
    featured: true,
    stack: ["MongoDB", "Express", "React", "Node.js"],
    links: [{ label: "nakhsh.com", href: "https://nakhsh.com" }],
    story: {
      problem:
        "A boutique brand needed its own online store, not a marketplace listing.",
      built:
        "The whole platform end to end: product catalogue, collections, cart, wishlist, and cash-on-delivery checkout with order calculation logic.",
      broke:
        "As the only developer, every layer was mine to get right: data model, API, UI and deployment.",
      solved:
        "Owned the full lifecycle, from system architecture to production deployment on a live custom domain.",
      outcome: "Live at nakhsh.com.",
    },
    pipeline: ["Catalogue", "Collections", "Cart & wishlist", "COD checkout", "Order totals", "Deploy"],
  },
  {
    slug: "humn",
    title: "HUMN Solutions — Corporate Site",
    tagline: "A six-page Next.js marketing site for an HR consultancy, built to be found and shared.",
    category: "Web",
    type: "Live site",
    featured: false,
    stack: ["Next.js", "SEO", "Open Graph"],
    links: [{ label: "humn.com.pk", href: "https://humn.com.pk" }],
    story: {
      problem:
        "An HR consultancy (recruitment, HR outsourcing, corporate training) needed a credible web presence.",
      built:
        "Six pages (Home, Services, Why HUMN, About, Team, Contact) in Next.js.",
      broke:
        "A marketing site that search engines can't read and that shares as a blank link is wasted.",
      solved:
        "SEO metadata plus Open Graph and Twitter card tags on every page, deployed to a live custom domain.",
      outcome: "Live at humn.com.pk.",
    },
    pipeline: ["Design", "6 pages", "SEO metadata", "OG / Twitter cards", "Custom domain"],
  },
];

export const skillGroups = [
  { name: "Languages", icon: "Code2", items: ["JavaScript", "TypeScript", "Python", "SQL", "HTML", "CSS"] },
  { name: "Frontend", icon: "Layers", items: ["React", "Next.js", "Angular", "NG-Zorro", "Tailwind CSS"] },
  { name: "Backend", icon: "Terminal", items: ["Node.js", "Express.js", "REST APIs", "Flask"] },
  { name: "Data", icon: "Database", items: ["MongoDB", "SQL", "SQLite", "pandas"] },
  { name: "AI & LLM", icon: "Bot", items: ["OpenAI API", "RAG", "Embeddings", "Vector search", "Whisper", "Prompt engineering"] },
  { name: "Automation & tools", icon: "Workflow", items: ["cron", "FTP pipelines", "YouTube Data API", "Git", "GitHub", "Cursor"] },
];

export const learning = ["LangChain", "LangGraph", "CrewAI", "FastAPI", "n8n"];

/** Navigation sections, used by both the navbar and the command palette. */
export const sections = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "under-the-hood", label: "This site" },
  { id: "contact", label: "Contact" },
];
