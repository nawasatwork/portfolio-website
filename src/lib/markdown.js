import { cacheLife } from "next/cache";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";

/**
 * MARKDOWN → HTML PIPELINE
 * ------------------------
 * unified runs a chain of plugins over a syntax tree:
 *
 *   Markdown text
 *     → remark-parse        Markdown → mdast (Markdown syntax tree)
 *     → remark-gfm          GitHub extras: tables, ~~strike~~, task lists, autolinks
 *     → remark-rehype       mdast → hast (HTML syntax tree). Raw HTML in the
 *                           Markdown is DROPPED here (safe default).
 *     → rehype-slug         adds id="..." to headings ("Why it broke" → "why-it-broke")
 *     → collectHeadings     (mine) records h2/h3 for the table of contents
 *     → rehype-autolink-headings   makes each heading a link to itself
 *     → rehype-pretty-code  syntax highlighting with Shiki (VS Code's engine),
 *                           a light and a dark theme in the same HTML
 *     → enhanceElements     (mine) external links open in a new tab, images
 *                           lazy-load, code blocks get a "Copy" button
 *     → rehype-stringify    hast → HTML string
 *
 * All of this runs on the SERVER at build time. The browser receives finished
 * HTML; none of these libraries (or Shiki's grammars) are shipped to visitors.
 *
 * "use cache": with Next.js Cache Components, async work during prerender must
 * be cached or wrapped in <Suspense>. Caching it also means each post is
 * rendered once, even though the page and its metadata both ask for it.
 * The Markdown string is the cache key, so editing a post re-renders it.
 */
export async function renderMarkdown(markdown) {
  "use cache";
  cacheLife("max");

  const headings = [];
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(collectHeadings, headings)
    .use(rehypeAutolinkHeadings, { behavior: "wrap", properties: { className: ["heading-link"] } })
    .use(rehypePrettyCode, {
      theme: { light: "github-light", dark: "github-dark-dimmed" },
      keepBackground: false, // our CSS paints the code block background
      defaultLang: { block: "plaintext" },
    })
    .use(enhanceElements)
    .use(rehypeStringify)
    .process(markdown);

  return { html: String(file), headings };
}

/* ── Tiny hand-written rehype plugins ───────────────────────────────────── */

/** Depth-first walk over a hast tree, calling `fn(node, parent)` for every element. */
function walk(node, fn, parent = null) {
  if (node.type === "element") fn(node, parent);
  for (const child of node.children ?? []) walk(child, fn, node);
}

/** Plain text of a node (all nested text joined). */
function textOf(node) {
  if (node.type === "text") return node.value;
  return (node.children ?? []).map(textOf).join("");
}

/** Pushes { id, text, depth } for every h2/h3 into `out` (for the table of contents). */
function collectHeadings(out) {
  return (tree) => {
    walk(tree, (node) => {
      if ((node.tagName === "h2" || node.tagName === "h3") && node.properties?.id) {
        out.push({ id: String(node.properties.id), text: textOf(node), depth: node.tagName === "h2" ? 2 : 3 });
      }
    });
  };
}

function enhanceElements() {
  return (tree) => {
    walk(tree, (node) => {
      // External links: new tab, and don't leak this page to the other site.
      if (node.tagName === "a" && /^https?:\/\//.test(String(node.properties?.href ?? ""))) {
        node.properties.target = "_blank";
        node.properties.rel = ["noopener", "noreferrer"];
      }
      // Images: don't download until they're near the viewport.
      if (node.tagName === "img") {
        node.properties.loading = "lazy";
        node.properties.decoding = "async";
      }
      // Code blocks (rehype-pretty-code wraps each <pre> in a <figure>):
      // add a Copy button. One delegated click listener in the browser
      // (ArticleBody.jsx) makes every button work, so there's no per-block JS.
      // (rehype-pretty-code stores the attribute under its literal HTML name.)
      const props = node.properties ?? {};
      if (node.tagName === "figure" && ("data-rehype-pretty-code-figure" in props || "dataRehypePrettyCodeFigure" in props)) {
        node.children.push({
          type: "element",
          tagName: "button",
          properties: { type: "button", className: ["copy-code"], dataCopyCode: "", ariaLabel: "Copy code" },
          children: [{ type: "text", value: "Copy" }],
        });
      }
    });
  };
}
