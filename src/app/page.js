import { experience, profile, projects, skillGroups, socials } from "@/data/portfolio";
import { siteUrl } from "@/lib/site";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import UnderTheHood from "@/components/sections/UnderTheHood";
import Writing from "@/components/sections/Writing";
import Contact from "@/components/sections/Contact";

/**
 * HOME PAGE: a Server Component that just stacks the sections in order.
 * It also outputs JSON-LD structured data (schema.org "Person"), which helps
 * Google understand who this page is about.
 */
export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: "Full-Stack Developer",
    url: siteUrl,
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
    worksFor: { "@type": "Organization", name: experience[0].company },
    alumniOf: { "@type": "CollegeOrUniversity", name: "SZABIST Islamabad" },
    sameAs: socials.filter((s) => s.href.startsWith("http")).map((s) => s.href),
    knowsAbout: skillGroups.flatMap((g) => g.items),
    hasPart: projects.map((p) => ({ "@type": "CreativeWork", name: p.title, description: p.tagline })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so content can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <UnderTheHood />
      <Writing />
      <Contact />
    </>
  );
}
