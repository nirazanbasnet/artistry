"use client";

import { useSyncExternalStore } from "react";

/**
 * Does this visitor want less movement?
 *
 * Replaces motion's `useReducedMotion`, which cannot be used for a render-time
 * branch in this version: it stores the media query result in a module-level
 * ref written from a layout effect and never triggers a re-render, so it
 * returns `null` on the first render and — unless something else happens to
 * re-render the component — `null` forever after.
 *
 * That was not a cosmetic problem. Every `if (reduced)` branch in this project
 * was unreachable, while motion itself *did* honour the OS setting and skipped
 * the reveal animation, leaving each element parked on its `initial` frame of
 * `opacity: 0`. Anyone browsing with reduced motion enabled got a blank page.
 *
 * `useSyncExternalStore` is the right tool: it subscribes properly, re-renders
 * on change, and takes an explicit server snapshot so SSR and hydration agree.
 */
const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

/**
 * The server cannot know the preference, so it renders the animated markup and
 * the client corrects on hydration. The CSS backstop in `globals.css` covers
 * that gap, so nothing is ever invisible in between.
 */
function getServerSnapshot() {
  return false;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
