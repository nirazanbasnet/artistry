# Motion

Animation is implemented with **motion** (`motion/react`, the library formerly
published as framer-motion). Shared curves, durations and variants live in
`src/lib/motion.ts` and mirror the CSS tokens, so JS- and CSS-driven animation
share one feel.

## Rules

1. **Reduced motion is not optional.** Every animated component must call
   `useReducedMotion()` and render a sensible resting state — the *finished*
   frame, never the pre-animation frame. A reduced-motion user must see the
   completed layout, full-width bars, final counter values and legible art.
   The global `@media (prefers-reduced-motion: reduce)` block in `globals.css`
   is a backstop, not a substitute.
2. **Animate transforms and opacity.** `x`, `y`, `scale`, `rotate`, `opacity`
   are cheap. Animating `width`/`height`/`top`/`left` forces layout — use it
   only where a FLIP is genuinely required, and keep the element count tiny
   (see `collage-stack.tsx`, which animates three nodes).
   For a bar that grows, scale a separate fill layer (`GrowBar`) rather than
   animating the container's width; that also keeps sibling columns aligned.
3. **Scroll-triggered reveals use `whileInView` with `viewportOnce`.**
   Never re-trigger on every scroll pass.
4. **Looping ambient animation must pause when off-screen.** Use `useInView` to
   gate timers (`collage-stack.tsx`) so background tabs and long pages do not
   burn CPU.
5. **Infinite marquees are CSS**, not JS — `animate-marquee` plus a duplicated
   track. Keep the seam exact: spacing goes on each tile's inline-end margin so
   one copy measures `n * (tile + gap)` and `-50%` lands precisely.
6. **No GIFs or video for UI motion.** Product mocks, illustrations and
   carousels are hard-coded SVG/DOM animation.

## Vocabulary

| Intent                   | Use                                        |
| ------------------------ | ------------------------------------------ |
| Section enters viewport  | `<Reveal>`                                 |
| List arrives in sequence | `<Stagger>` + `<StaggerItem>`              |
| Headline sets line by line | `<RevealLines>`                          |
| Number counts up         | `<CountUp>`                                |
| Bar sweeps out           | `<GrowBar>`                                |
| Endless horizontal strip | `<MarqueeRow>`                             |

## Timing

Reveals `--duration-slow` (0.64s) on `--ease-out-soft`. Hovers and taps
`--duration-fast` (0.18s). Ambient loops run 1.4–1.6s with a rest between
repeats and `repeatType: "reverse"` so nothing snaps back to its start frame.
