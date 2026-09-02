"use client";

import * as motionReact from "motion/react";

import { inView, riseIn, stagger } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

const { motion } = motionReact;

/**
 * Rise-and-fade a block into view, once.
 *
 * `useReducedMotion` short-circuits to a plain element rather than animating
 * to zero distance, which keeps the node out of motion's render path entirely
 * for anyone who has asked the OS for less movement.
 *
 * The `key` is load-bearing, and its absence was a shipped bug: `useReducedMotion`
 * reports `null` on the server and on the first client render, so the motion
 * branch renders first and motion writes `opacity: 0; transform: translateY(24px)`
 * straight onto the DOM node. When the hook resolves to `true` and this swaps to
 * a plain element of the *same tag*, React reuses that node and never clears the
 * inline style it did not set. The result was a permanently invisible hero for
 * every visitor with reduced motion enabled. Changing the key forces a remount,
 * so the static branch gets a clean node.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const reduced = usePrefersReducedMotion();
  const Comp = motion[as];

  if (reduced) {
    const Plain = as;
    return (
      <Plain key="static" className={className}>
        {children}
      </Plain>
    );
  }

  return (
    <Comp
      key="motion"
      data-reveal
      className={className}
      variants={riseIn}
      transition={{ delay }}
      {...inView}
    >
      {children}
    </Comp>
  );
}

/**
 * Walks its children in one after another. Children must be `<RevealItem>`
 * (or anything using the `riseIn` variants) for the stagger to reach them.
 */
export function RevealGroup({
  children,
  className,
  delayChildren = 0,
  staggerChildren = 0.08,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delayChildren?: number;
  staggerChildren?: number;
  as?: "div" | "ul" | "section";
}) {
  const reduced = usePrefersReducedMotion();
  const Comp = motion[as];

  if (reduced) {
    const Plain = as;
    return (
      <Plain key="static" className={className}>
        {children}
      </Plain>
    );
  }

  return (
    <Comp
      key="motion"
      data-reveal
      className={className}
      variants={stagger(delayChildren, staggerChildren)}
      {...inView}
    >
      {children}
    </Comp>
  );
}

export function RevealItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const reduced = usePrefersReducedMotion();
  const Comp = motion[as];

  if (reduced) {
    const Plain = as;
    return (
      <Plain key="static" className={className}>
        {children}
      </Plain>
    );
  }

  return (
    <Comp key="motion" data-reveal className={cn(className)} variants={riseIn}>
      {children}
    </Comp>
  );
}
