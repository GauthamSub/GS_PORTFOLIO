STATUS: COMPLETE

# Website Improvement Tracker

## Priority Fixes

- [x] Stop automatic slider motion when reduced motion changes while a project page is open.
- [x] Split project and library code from the initial homepage bundle. Entry chunk 727 kB → 586 kB before compression.

## Discovered Improvements

### Pass 1

- [x] Moderate — Allow typing signed NASA arm target coordinates without rewriting an unfinished value.
- [x] Moderate — Restore a valid GearLab test selection when a chart layer becomes visible again.
- [x] Moderate — Return keyboard focus to the relevant control after clearing Skills or Drawing Library state.
- [x] Moderate — Keep the existing asset audit from truncating later sections in PLAN.md.

### Pass 2

- [x] High — Expose the homepage rig’s jog wheel to assistive technology.
- [x] High — Align accessible names with the visible gear and skill labels.
- [x] Moderate — Render exactly one document title on direct loads and client navigation.
- [x] Moderate — Let ParkSense keypad and echo updates expire without an animation loop under reduced motion.

### Pass 3

- [x] Moderate — Make the Air Motor’s scrollable manufacturing table reachable by keyboard on phones.

## Final audit

- The context-mode production build exited successfully and generated metadata for 12 routes. Vite still reports a chunk size advisory for the 586 kB homepage entry. The repository has no lint script. Separate static checks passed for undefined JavaScript and JSX identifiers and unreachable code.
- Chrome checked 16 route and anchor entries at 320, 390, 768, and 1440 px. The sweep covered 70 internal URLs and found no missing linked assets, broken images, page errors, or horizontal page overflow.
- Axe checks passed on the sampled desktop and phone routes, the open navigation drawer, and five expanded project interactions. Focus restoration, keyboard table scrolling, live reduced motion, and the GearLab, NASA, and ParkSense fixes passed targeted browser checks.
- The final pass found zero remaining critical, high, or moderate issues within the inspected behavior.
