"use client";

import { MotionConfig } from "motion/react";

/**
 * App-wide client providers.
 *
 * MotionConfig reducedMotion="never": the site's animations always play, even
 * when the operating system asks for reduced motion. Motion is a core part of
 * this portfolio's design, so it's a deliberate choice (see the trade-offs
 * section in docs/INTERVIEW-GUIDE.md). Changing this one prop to "user" would
 * make every Motion animation follow the OS setting again.
 */
export default function Providers({ children }) {
  return <MotionConfig reducedMotion="never">{children}</MotionConfig>;
}
