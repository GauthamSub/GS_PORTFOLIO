# Autonomous React + Tailwind Engineering Protocol

## 1. Environment & Verification Gate

- **Stack:** React + Tailwind CSS.
- **Mandatory Build Check:** After every change, run `npm run build` and `npm run lint` if present in `package.json`. Use the repository's context-mode build helper when available. Browser-check affected UI on desktop and mobile.
- **Self-Healing & Rollback:** Diagnose build failures or regressions immediately. If a fix still fails after two attempts, undo only the edits made for that task, preserve existing work and staging, mark the item `[!] (Skipped - Build Failure)` in `IMPROVEMENTS.md`, and continue.
- **Git Discipline:** Work on `codex/auto-improve`. Create it from the current HEAD if needed. Make one atomic commit per verified fix. Stage only files or hunks relevant to the fix.

## 2. Two-Phase Execution Loop

1. **Phase 1 — Immediate Priority Fixes:** Complete the unchecked tasks under `## Priority Fixes` in `IMPROVEMENTS.md` in order. Verify each fix, check it off, and commit it. Begin auditing after the priority list has no unchecked tasks.
2. **Phase 2 — Recursive Self-Audit & Execution Loop:** Inspect the React and Tailwind codebase against the five audit pillars. Record up to five high-impact issues per pass under `## Discovered Improvements`, ordered Critical, High, then Moderate. Fix, verify, check off, and commit each individually. Repeat the full audit after clearing the batch.

## 3. Audit Rubric

1. **React Logic & Stability:** Race conditions, stale closures, uncleaned effects or timers, missing keys, unhandled errors, broken links or handlers, and missing loading, empty, or error states.
2. **Tailwind & Responsive Layout:** Overflow, overlap, wrapping, clipped text, contrast, and interaction states at widths from 320px to 768px and on desktop.
3. **Performance & Bundle Hygiene:** Large media, offscreen image loading, costly calculations or rendering, and unused code.
4. **Accessibility (WCAG AA):** Alternative text, accessible names and labels, contrast, visible focus, keyboard interaction, and heading hierarchy.
5. **SEO & Metadata:** Titles, descriptions, OpenGraph tags, and semantic landmarks.

## 4. Strict Anti-Busywork & Exit Rule

- **No Trivial Churn:** Prioritize reproducible defects and material improvements. Avoid cosmetic edits made solely to prolong the loop.
- **Stopping Condition:** When a comprehensive audit finds zero remaining Critical, High, or Moderate issues, write `STATUS: COMPLETE` on line 1 of `IMPROVEMENTS.md`, summarize the commits, and stop.
