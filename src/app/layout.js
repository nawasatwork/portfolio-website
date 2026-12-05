import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";
import { THEME_SCRIPT } from "@/lib/theme";
import { siteUrl } from "@/lib/site";
import { getPostSummaries } from "@/lib/blog";
import Providers from "@/components/layout/Providers";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ScrollProgress from "@/components/layout/ScrollProgress";
import CommandPalette from "@/components/layout/CommandPalette";

/**
 * ROOT LAYOUT: wraps every page.
 *
 * Fonts: next/font downloads the Google fonts at BUILD time and serves them
 * from this site, so there's no request to Google from the visitor, no
 * layout shift, and each font is exposed as a CSS variable used in globals.css.
 */
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const description = `${profile.title}. ${profile.summary}`;

/** Metadata API: Next.js turns this object into <title>, <meta> and OG/Twitter tags. */
export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${profile.shortName} | ${profile.title}`, template: `%s | ${profile.shortName}` },
  description,
  applicationName: `${profile.shortName} Portfolio`,
  authors: [{ name: profile.name }],
  keywords: ["Full-Stack Developer", "MERN", "Next.js", "Angular", "React", "Node.js", "RAG", "OpenAI", "Islamabad", "Pakistan", "Remote"],
  openGraph: {
    type: "website",
    url: "/",
    title: `${profile.shortName}: ${profile.title}`,
    description,
    siteName: `${profile.shortName} Portfolio`,
  },
  twitter: { card: "summary_large_image", title: `${profile.shortName}: ${profile.title}`, description },
  alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07080b" },
    { media: "(prefers-color-scheme: light)", color: "#f5f4ef" },
  ],
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the inline script changes data-theme before
    // React hydrates, so the attribute legitimately differs from the server HTML.
    <html
      lang="en"
      data-theme="dark"
      // Smooth-scroll for in-page anchors, but let Next.js turn it off during
      // route changes and back/forward (otherwise pages visibly glide to the top).
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="grain bg-grid min-h-screen">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          Skip to content
        </a>
        <Providers>
          <ScrollProgress />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          {/* Only what the palette needs, so the client bundle stays small */}
          <CommandPalette posts={getPostSummaries().map(({ slug, title, tags }) => ({ slug, title, tags }))} />
        </Providers>
      </body>
    </html>
  );
}
