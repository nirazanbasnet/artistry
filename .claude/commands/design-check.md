---
description: Screenshot the built site and diff it against the source composition.
argument-hint: "[section name or CSS y-range, e.g. pricing or 2950-3800]"
allowed-tools: Bash, Read, Grep
---

Compare the running build against the design composition for: **$ARGUMENTS**
(if empty, sweep the whole page).

The composition lives in `~/Downloads/aica-landing.jpg` — 4320 × 22470, i.e.
1440 CSS px wide at 3×. Divide any pixel measurement by 3 to get CSS px.

Steps:

1. Build and serve: `bun run build` then start on a free port.
2. Screenshot with headless Chrome at `--force-device-scale-factor=2` and
   `--force-prefers-reduced-motion`. The reduced-motion flag is essential —
   it renders the resting state, so you are not diffing a mid-animation frame
   (counters at 0, bars half-grown, the collage mid-rotation).
3. Crop the same CSS y-range from both, scale both to a common width, and
   compose them side by side (design left, build right).
4. Read the comparison and report differences in **CSS px**.

Check, in this order — earlier items cause the later ones:

- section start offsets and overall page height (design is 7490 CSS tall)
- container alignment: content spans 108 → 1332
- type size and line-height (base is 16 px; heavy JP headings sit ~44–64 px)
- colour: sample the pixel rather than eyeballing it

Report a short list of concrete deltas with the token or class to change. Do not
edit anything unless asked.
