"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, Download } from "lucide-react";
import { profile, socials } from "@/data/portfolio";
import ParticleField from "@/components/ui/ParticleField";
import Typewriter from "@/components/ui/Typewriter";
import MagneticButton from "@/components/ui/MagneticButton";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";

/**
 * HERO
 * The name is built from three nested layers per letter, so the three
 * animations never fight over the same `transform`:
 *   1. outer  : an endless wave. Each letter bobs up and back; its start is
 *               offset by its position, so the bump travels across the name.
 *   2. middle : hover pop (spring up, scale, tilt), then springs back.
 *   3. inner  : the entrance. The letter slides up from below an
 *               overflow-hidden mask, staggered 35ms per letter.
 * "Raza" also has a gradient flowing through it (CSS keyframes, globals.css).
 *
 * The role line is a typewriter (components/ui/Typewriter.jsx).
 *
 * Scrolling away moves the content up and fades it (parallax). useScroll
 * tracks this section only (`target`), and useTransform maps that 0→1
 * progress to a y-offset and an opacity.
 */
const letterIn = (n) => ({
  initial: { y: "110%" },
  animate: { y: "0%" },
  transition: { duration: 0.8, delay: 0.3 + n * 0.035, ease: [0.22, 1, 0.36, 1] },
});
const fadeUp = (delay) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
});

const github = socials.find((s) => s.label === "GitHub");
const linkedin = socials.find((s) => s.label === "LinkedIn");

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const words = profile.shortName.split(" ");

  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] items-center overflow-hidden">
      <ParticleField className="absolute inset-0 size-full" />
      {/* Soft coloured glows + a fade into the page background at the bottom */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/4 size-[520px] rounded-full bg-accent/10 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 bottom-10 size-[460px] rounded-full bg-accent-2/10 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />

      <motion.div style={{ y, opacity }} className="relative mx-auto w-full max-w-6xl px-6 pt-24">
        <motion.p {...fadeUp(0.1)} className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-line bg-elevated/50 px-3.5 py-1.5 text-xs text-muted backdrop-blur">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-pulse-ring rounded-full bg-accent" />
            <span className="relative inline-flex size-2 rounded-full bg-accent" />
          </span>
          {profile.availability} · {profile.location}
        </motion.p>

        <h1 className="sr-only">
          {profile.name}, {profile.title}
        </h1>
        <div aria-hidden="true" className="text-[clamp(3.5rem,13vw,10.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
          {words.map((word, wi) => (
            <span key={word} className="mr-[0.18em] inline-block whitespace-nowrap last:mr-0">
              {word.split("").map((ch, ci) => {
                // Position of this letter across the whole name (for staggering)
                const n = words.slice(0, wi).join("").length + ci;
                return (
                  // Layer 1: endless wave (bob up and back, offset per letter)
                  <motion.span
                    key={ci}
                    className="inline-block"
                    animate={{ y: ["0em", "-0.07em", "0em"] }}
                    transition={{ duration: 1.1, ease: "easeInOut", repeat: Infinity, repeatDelay: 2.4, delay: 1.6 + n * 0.09 }}
                  >
                    {/* Layer 2: hover pop with a playful tilt */}
                    <motion.span
                      className="inline-block cursor-default"
                      whileHover={{ y: "-0.14em", scale: 1.08, rotate: n % 2 ? 6 : -6 }}
                      transition={{ type: "spring", stiffness: 400, damping: 12 }}
                    >
                      {/* Layer 3: the mask + slide-up entrance */}
                      <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                        <motion.span
                          {...letterIn(n)}
                          style={wi === 1 ? { animationDelay: `${n * -0.4}s` } : undefined}
                          className={`inline-block ${wi === 1 ? "font-serif font-normal italic text-gradient-flow pr-[0.04em]" : ""}`}
                        >
                          {ch}
                        </motion.span>
                      </span>
                    </motion.span>
                  </motion.span>
                );
              })}
            </span>
          ))}
        </div>

        <motion.p {...fadeUp(0.9)} className="mt-8 flex items-center gap-3 text-xl text-muted sm:text-2xl">
          <span className="font-mono text-base text-accent sm:text-lg">&gt;_</span>
          <Typewriter phrases={profile.roles} />
        </motion.p>

        <motion.p {...fadeUp(1.05)} className="mt-5 max-w-2xl text-base leading-relaxed text-muted text-pretty sm:text-lg">
          {profile.summary}
        </motion.p>

        <motion.div {...fadeUp(1.2)} className="mt-10 flex flex-wrap items-center gap-3">
          <MagneticButton href="#projects" className="bg-accent text-accent-ink hover:brightness-110">
            See my work <ArrowDown className="size-4" />
          </MagneticButton>
          <MagneticButton href={profile.resume} download className="border border-line bg-elevated/60 backdrop-blur hover:border-accent/50">
            <Download className="size-4" /> Resume
          </MagneticButton>
          <div className="ml-1 flex items-center gap-1">
            <a href={github.href} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink">
              <GithubIcon />
            </a>
            <a href={linkedin.href} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink">
              <LinkedinIcon />
            </a>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        {...fadeUp(1.6)}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-faint sm:flex"
      >
        <span>
          Scroll · or press <kbd className="rounded border border-line px-1">Ctrl K</kbd>
        </span>
        <motion.span
          aria-hidden="true"
          className="h-10 w-px bg-gradient-to-b from-accent to-transparent"
          animate={{ scaleY: [0, 1, 0], originY: [0, 0, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </section>
  );
}
