"use client";

import { useEffect, useState } from "react";

/**
 * TYPEWRITER
 * Types a phrase letter by letter, pauses, deletes it backwards, then types
 * the next phrase, looping forever.
 *
 * It's a small state machine driven by ONE setTimeout at a time:
 *
 *   typing ──(phrase complete)──► pausing ──(after `hold` ms)──► deleting
 *     ▲                                                             │
 *     └────────────── (text empty: move to next phrase) ◄───────────┘
 *
 * Every time `text` or `phase` changes, the effect schedules the next single
 * step and cleans up the previous timer, so there are never two timers
 * fighting each other (and nothing leaks when the component unmounts).
 *
 * Accessibility: screen readers would announce every keystroke, so the
 * animated text is aria-hidden and a visually hidden list of all the
 * phrases is provided instead.
 */
export default function Typewriter({ phrases, typeSpeed = 70, deleteSpeed = 35, hold = 1600, gap = 400 }) {
  const [index, setIndex] = useState(0); // which phrase
  const [text, setText] = useState(""); // what's currently visible
  const [phase, setPhase] = useState("typing"); // typing | pausing | deleting

  useEffect(() => {
    const full = phrases[index];
    let timer;

    if (phase === "typing") {
      if (text.length < full.length) {
        // Small random jitter makes the typing feel human, not robotic.
        // (Random values are only read inside effects; see ARCHITECTURE.md §3.)
        const jitter = Math.random() * 40;
        timer = setTimeout(() => setText(full.slice(0, text.length + 1)), typeSpeed + jitter);
      } else {
        timer = setTimeout(() => setPhase("deleting"), hold);
      }
    } else if (phase === "deleting") {
      if (text.length > 0) {
        timer = setTimeout(() => setText(full.slice(0, text.length - 1)), deleteSpeed);
      } else {
        timer = setTimeout(() => {
          setIndex((i) => (i + 1) % phrases.length);
          setPhase("typing");
        }, gap);
      }
    }

    return () => clearTimeout(timer);
  }, [text, phase, index, phrases, typeSpeed, deleteSpeed, hold, gap]);

  return (
    <span className="inline-flex items-center">
      <span className="sr-only">{phrases.join(", ")}</span>
      <span aria-hidden="true" className="whitespace-pre text-ink">
        {text}
      </span>
      <span aria-hidden="true" className="ml-1 inline-block h-[1.1em] w-[0.08em] min-w-[2px] animate-caret bg-accent" />
    </span>
  );
}
