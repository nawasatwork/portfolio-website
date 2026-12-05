import Reveal from "./Reveal";

/**
 * Consistent heading for every section:  "01 — About"  +  a big title
 * whose `accent` part is rendered in an italic serif with the gradient.
 * Server Component: it renders once on the server; only <Reveal> ships JS.
 */
export default function SectionHeading({ index, eyebrow, title, accent, description }) {
  return (
    <div className="mb-14 max-w-3xl">
      <Reveal>
        <p className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-faint">
          <span className="text-accent">{String(index).padStart(2, "0")}</span>
          <span className="h-px w-8 bg-line" aria-hidden="true" />
          {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl">
          {title}{" "}
          {accent && <span className="font-serif font-normal italic text-gradient">{accent}</span>}
        </h2>
      </Reveal>
      {description && (
        <Reveal delay={0.16}>
          <p className="mt-5 text-lg leading-relaxed text-muted text-pretty">{description}</p>
        </Reveal>
      )}
    </div>
  );
}
