# Upgrade Tasks

Each round must leave `npm run build` and `npm run lint` passing, and is committed separately.

## Rounds

- [x] **Round 1 — Dead code & dependencies:** remove unused shadcn/ui components, hooks and npm packages; drop stale `bun.lockb` and `App.css`; fix the lint errors that were already failing.
- [ ] **Round 2 — Lint & tooling hardening:** enable unused-variable checks, add `typecheck` script, ESM tailwind config, Node engine pin.
- [ ] **Round 3 — Strict TypeScript:** turn on `strict`, type result colors as a union, remove unsafe casts and non-null assertions.
- [ ] **Round 4 — Result card colors:** the result colors (`mystic-blue`, `toxic-red`, …) were never defined and were built with dynamic class names Tailwind can't see; add the theme colors and a static class map.
- [ ] **Round 5 — Quiz state hook:** extract `useQuiz`; fix double-click double-scoring, clear pending timers, derive max score from the questions instead of hard-coding it.
- [ ] **Round 6 — Webcam robustness:** stop the camera on unmount, correct the score on the selfie (it said `/500`), handle missing `getUserMedia`, mirror the preview.
- [ ] **Round 7 — Accessibility:** dialog semantics + Escape + focus for the webcam modal, labels on icon buttons, `prefers-reduced-motion`, decorative elements hidden from screen readers.
- [ ] **Round 8 — UI/UX polish:** quiz progress bar, themed 404 page, keyboard shortcuts (A–D) for answers, safer share/clipboard flow.
- [ ] **Round 9 — Performance & SEO:** lazy-load the webcam modal, vendor chunk split, fix the invalid `<parameter>` tag in `index.html`, add theme-color / OG tags.
- [x] **Round 10 — Tests:** add Vitest with unit tests for scoring and result lookup; run them in a `test` script.

## Deployment

- [ ] Replace Vercel with a Cloudflare Worker (static assets, SPA fallback) via `wrangler.jsonc`.
- [ ] Create the Worker, connect the Git repo, attach the custom subdomain, deploy, verify over HTTPS.

## Discovered along the way

