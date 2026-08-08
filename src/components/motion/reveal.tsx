"use client";

import * as motionReact from "motion/react";

import { inView, riseIn, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

const { motion, useReducedMotion } = motionReact;

/**
 * Rise-and-fade a block into view, once.
 *
 * `useReducedMotion` short-circuits to a plain element rather than animating
 * to zero distance — that keeps the node out of motion's render path entirely
 * for anyone who has asked the OS for less movement.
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
  const reduced = useReducedMotion();
  const Comp = motion[as];

  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  return (
    <Comp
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
  const reduced = useReducedMotion();
  const Comp = motion[as];

  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  return (
    <Comp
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
  const reduced = useReducedMotion();
  const Comp = motion[as];

  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  return (
    <Comp className={cn(className)} variants={riseIn}>
      {children}
    </Comp>
  );
}
