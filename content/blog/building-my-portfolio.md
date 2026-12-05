---
title: "How I built my portfolio as a project, not a page"
description: "Static rendering, a hand-built command palette, shared-element transitions and a Markdown blog: the engineering decisions behind this site and why I made them."
date: 2026-12-04
tags: [Next.js, React, Web Performance]
---

Most developer portfolios are a list of links. I wanted mine to *be* the proof: a small, real product that shows how I think about performance, accessibility and maintainability, not just a page that claims I do.

Here are the decisions that shaped it.

## Static first, interactive where it matters

The site is built on the **Next.js App Router**. Every page you're reading is prerendered to plain HTML at build time, so it loads instantly and search engines can read it without running any JavaScript.

Interactivity is opt-in. Components are **Server Components** by default and send zero JavaScript to the browser. Only the parts that need state or events are marked `"use client"`: the particle hero, the command palette, the project filters. Everything else is just HTML.

> The fastest JavaScript is the JavaScript you never send.

## Mouse movement never re-renders React

A cursor fires dozens of events per second. Calling `setState` on each one would re-render components 60 times a second for a glow effect. So none of the mouse-driven effects use React state:

- the **spotlight cards** write the cursor position into CSS variables,
- the **magnetic buttons** use Motion values,
- the **particle canvas** keeps the cursor in a plain variable inside its animation loop.

```js title="SpotlightCard.jsx"
function handlePointerMove(e) {
  const rect = ref.current.getBoundingClientRect();
  // CSS reads these in a radial-gradient: no React render involved
  ref.current.style.setProperty("--x", `${e.clientX - rect.left}px`);
  ref.current.style.setProperty("--y", `${e.clientY - rect.top}px`);
}
```

## Theming without the flash

React hydrates *after* the first paint, so a theme stored only in React state shows the wrong colours for a moment on every load. The fix is a tiny inline script in `<head>` that sets `data-theme` on `<html>` before anything is drawn. CSS variables do the rest.

Switching theme uses the **View Transitions API**: the browser snapshots the page, the theme flips, and a growing `clip-path: circle()` reveals the new one from wherever you clicked.

## A command palette, built from scratch

Press **Ctrl + K** (or ⌘K) anywhere on the site. I could have installed a library, but building it myself meant learning the **ARIA combobox pattern** properly: focus stays in the search box, the arrow keys move a virtual highlight announced through `aria-activedescendant`, and Escape always closes it.

## The blog: Markdown in, static HTML out

This post is a Markdown file in the repository. At build time, a [unified](https://unifiedjs.com) pipeline turns it into HTML:

1. parse the Markdown into a syntax tree,
2. convert it to an HTML tree (dropping any raw HTML, for safety),
3. add heading anchors and collect them for the table of contents,
4. highlight code with **Shiki**, the same engine VS Code uses, in both a light and a dark theme,
5. turn the tree back into an HTML string.

None of those libraries reach your browser. You get finished HTML, and switching theme just swaps which colour variables the code uses.

## What I'd do next

- Per-project case-study pages with screenshots.
- End-to-end tests for the palette, modal and contact form, with a Lighthouse budget in CI.
- An "ask my resume" chatbot using retrieval-augmented generation, the same technique I've used for client work.

If you're building your own portfolio, my advice is to treat it like client work: pick a few things to do really well, and be ready to explain every one of them.
