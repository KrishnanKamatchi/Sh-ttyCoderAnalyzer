# Upgrade Tasks

Each round must leave `npm run build` and `npm run lint` passing, and is committed separately.

## Rounds

- [x] **Round 1 — Dead code & dependencies:** remove unused shadcn/ui components, hooks and npm packages; drop stale `bun.lockb` and `App.css`; fix the lint errors that were already failing.
- [x] **Round 2 — Lint & tooling hardening:** enable unused-variable checks, add `typecheck` script, ESM tailwind config, Node engine pin.
- [x] **Round 3 — Strict TypeScript:** turn on `strict`, type result colors as a union, remove unsafe casts and non-null assertions.
- [x] **Round 4 — Result card colors:** the result colors (`mystic-blue`, `toxic-red`, …) were never defined and were built with dynamic class names Tailwind can't see; add the theme colors and a static class map.
- [x] **Round 5 — Quiz state hook:** extract `useQuiz`; fix double-click double-scoring, clear pending timers, derive max score from the questions instead of hard-coding it.
- [x] **Round 6 — Webcam robustness:** stop the camera on unmount, correct the score on the selfie (it said `/500`), handle missing `getUserMedia`, mirror the preview.
- [x] **Round 7 — Accessibility:** dialog semantics + Escape + focus for the webcam modal, labels on icon buttons, `prefers-reduced-motion`, decorative elements hidden from screen readers.
- [x] **Round 8 — UI/UX polish:** quiz progress bar, themed 404 page, keyboard shortcuts (A–D) for answers, safer share/clipboard flow.
- [x] **Round 9 — Performance & SEO:** lazy-load the webcam modal, vendor chunk split, fix the invalid `<parameter>` tag in `index.html`, add theme-color / OG tags.
- [x] **Round 10 — Tests:** add Vitest with unit tests for scoring and result lookup; run them in a `test` script.

## Deployment

- [x] Replace Vercel with a Cloudflare Worker (static assets, SPA fallback) via `wrangler.jsonc`.
- [x] Create the Worker, connect the Git repo, attach the custom subdomain, deploy, verify over HTTPS.

## Discovered along the way

- [x] Lint was already failing on `main` before any changes (3 errors) — fixed in Round 1.
- [x] Result colors were undefined, so result cards had no border/title color — fixed in Round 4.
- [x] Answer buttons could be double-clicked within the 300 ms advance delay, scoring twice — fixed in Round 5.
- [x] Webcam "Retake" acquired a new stream before the `<video>` re-mounted, so it was never attached and the camera stayed on — fixed in Round 6.
- [x] 404 page used light gray/blue styling that clashed with the dark theme — fixed in Round 8.
- [x] Header logo used a blocking `alert()` before reloading — replaced with a toast in Round 8 (instant reload on the intro screen).
- [x] `index.html` used an invalid `<parameter name="author">` tag and advertised a large Twitter card with no image — fixed in Round 9.
- [x] The git remote URL embedded a (now-rejected) GitHub token in `.git/config` — remote switched to SSH and token removed; revoke the old token on GitHub.
- [x] The zone's `*.krishnankamatchi.dev/*` route (portfolio Worker) captured the new subdomain — added a host-specific route in `wrangler.jsonc`.
