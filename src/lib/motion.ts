import type { Transition, Variants } from "motion/react";

/**
 * Shared motion vocabulary. Every animation in the app pulls from here so the
 * whole site decelerates on the same curve.
 *
 * The durations mirror `--duration-*` in `globals.css`; motion values cannot
 * read CSS custom properties, so this is the one sanctioned duplication.
 * Keep the two in step.
 */

export const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;

export const DURATION = { fast: 0.18, base: 0.32, slow: 0.64 } as const;

export const transition: Transition = {
  duration: DURATION.slow,
  ease: EASE_OUT_SOFT,
};

/** Rise-and-fade. The default entrance for a section or a card. */
export const riseIn: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition },
};

/** Parent wrapper that walks its children in. Pair with `riseIn`. */
export const stagger = (delayChildren = 0, staggerChildren = 0.08): Variants => ({
  hidden: {},
  visible: { transition: { delayChildren, staggerChildren } },
});

/**
 * Standard `whileInView` config: fire once, a little before the element is
 * fully on screen so the motion reads as anticipation rather than a jolt.
 */
export const inView = {
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, margin: "0px 0px -12% 0px" },
} as const;
