import Link from "next/link";

/** Custom 404 page, rendered for any URL that doesn't exist. */
export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[80vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-sm text-accent">404 · route not found</p>
      <h1 className="mt-4 text-6xl font-semibold tracking-tight sm:text-7xl">
        Nothing <span className="font-serif font-normal italic text-gradient">shipped here.</span>
      </h1>
      <p className="mt-5 text-lg text-muted">This page doesn&apos;t exist, but plenty of others do.</p>
      <Link href="/" className="mt-8 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-ink hover:brightness-110">
        Back to the portfolio
      </Link>
    </section>
  );
}
