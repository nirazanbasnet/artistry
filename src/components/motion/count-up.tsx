"use client";

import { useEffect, useRef } from "react";
import * as motionReact from "motion/react";

import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

const { animate, useInView } = motionReact;

/**
 * Counts a stat figure up when it scrolls into view, once.
 *
 * The element renders its **final value** on the server and on first paint, so
 * the number is correct for crawlers, for reduced-motion users, and in the
 * moment before hydration. The animation only ever replays a value already on
 * screen.
 *
 * It writes `textContent` through a ref rather than holding the tween in
 * React state: sixty setState calls a second would re-render this subtree on
 * every frame, and React's own lint rightly objects to seeding that from an
 * effect body. The DOM node is the external system here, which is exactly what
 * an effect is for.
 */
export function CountUp({
  value,
  decimals = 0,
  suffix = "",
  duration = 1.2,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !isInView || reduced) return;

    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        node.textContent = `${latest.toFixed(decimals)}${suffix}`;
      },
    });

    return () => {
      controls.stop();
      // Restore the true figure if the tween is cut short by an unmount or a
      // prop change, so a partial number is never left on screen.
      node.textContent = `${value.toFixed(decimals)}${suffix}`;
    };
  }, [isInView, reduced, value, decimals, suffix, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
