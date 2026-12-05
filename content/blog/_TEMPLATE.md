---
# ─────────────────────────────────────────────────────────────────────────────
# HOW TO PUBLISH A POST
# 1. Copy this file and rename it. The file name becomes the URL:
#      my-new-post.md  →  yoursite.com/blog/my-new-post
#    Use lowercase words joined by hyphens. Files starting with "_" are ignored.
# 2. Fill in the fields below, write the post in Markdown, save.
# 3. `npm run dev` to preview at http://localhost:3000/blog
# 4. Commit and push: Vercel rebuilds and the post is live.
# ─────────────────────────────────────────────────────────────────────────────

title: "Your post title"                 # required
description: "One or two sentences. Shown in the list, in search results and on the LinkedIn preview card."
date: 2026-12-04                         # required, YYYY-MM-DD
# updated: 2026-12-10                    # optional: set when you meaningfully edit a post
tags: [AI, Next.js]                      # optional: becomes the filters on /blog
# linkedin: "https://www.linkedin.com/posts/..."   # optional: adds "Discuss on LinkedIn" links
draft: true                              # true = only visible in `npm run dev`. Delete the line (or set false) to publish.
---

Start with a hook, the same first line you'd use on LinkedIn.

## Use "##" for sections

They become the "On this page" table of contents. Use `###` for sub-sections.

**Bold**, *italic*, [a link](https://example.com), `inline code`, ~~strikethrough~~.

- Bullet lists
- work like this

1. And numbered
2. lists like this

> A line starting with ">" becomes a large pull quote.

Code blocks get syntax highlighting and a Copy button. Add a language after the backticks, plus an optional file name:

```js title="example.js"
export function greet(name) {
  return `Hello, ${name}!`;
}
```

Highlight lines with `{2}` or ranges like `{1,3-4}` after the language:

```python {2}
def total(items):
    return sum(item.price for item in items)  # this line is highlighted
```

| Tables | work | too |
| ------ | ---- | --- |
| a      | b    | c   |

Images: put the file in `public/blog/` and reference it like this:

![Describe the image for screen readers](/blog/example.png)
