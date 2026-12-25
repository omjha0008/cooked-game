# COOKED

A free, single-player day-in-the-life pixel-art browser game about studying in a theory-only college with no placements. Swipe away distractions, keep real messages from Mom, Sir, and teammates (even when disguised inside noisy apps), and survive 7 days through Exam Week. After each survived day, an optional server-side AI reads your mistakes and writes **tomorrow's notifications** while game code stays in control of truth, categories, and scores.

**Live game:** [cooked.om-jha.com.np](https://cooked.om-jha.com.np) · **License:** [MIT](LICENSE) · **Run time:** ~2–3 minutes for all 7 days (~129s active play in the average winning bot run, plus debriefs)

---

## Features

- **7-day notification triage** — escalating spawn rate, shorter fuses, and disguised traps leading into the Day-7 **SIR (EXAM WEEK BOSS)** storm.
- **Disguised traps & fake urgency** — real messages from Mom or Sir can wear noisy app chrome (Discord, Reels, shopping); fake `URGENT` bait comes from sketchy senders.
- **Adversarial AI (optional, never blocking)** — code builds each day's slots and detects your weak spot; `/api/notifications` and `/api/autopsy` ask a server-side provider chain (**Groq → Gemini → OpenRouter**) to fill only sender/text/why copy, roasts, and the autopsy. If keys are missing or a call fails, the game seamlessly uses built-in handwritten pools (**66 pings**, **24 + 6 roasts**, **5 loss + 4 win autopsies**).
- **Visible AI status** — the round HUD shows `AI: live` or `AI: fallback`, debriefs report whether tomorrow's prefetched roster is live or fallback, and the result card records the AI mode.
- **First-visit practice card** — a quick interactive Reel Goblin demo ping before Day 1 (skippable, remembered via `localStorage`).
- **3 daily coping moves** — pick one before each day, each with a real trade-off.
- **4 pixel-art themes & CRT overlay** — **Paper Notebook** (default), **Cotton Candy**, **Berry Velvet**, and **Ocean Pop**, saved in `localStorage` with a toggleable CRT scanline overlay (`?theme=<id>&crt=on|off` overrides initial display).
- **Code-drawn sprites & reactive student** — 16×16 animated sender avatars (9 senders + Day-7 boss) and a 24×24 student at a desk with 6 mood states (`focus`, `happy`, `startled`, `sweat`, `cooked`, `win`) and speech bubbles.
- **Chai mug boost** — tappable mug on the desk strip restores `+5` Sanity on a `10s` cooldown.
- **Daily Cooked mode & local persistence** — deterministic IST daily seed (or random seed), best score, and consecutive IST day streak stored in `localStorage` (`cooked.v1.best`, `cooked.v1.streak`, `cooked.v1.settings`).
- **Shareable result card** — 1080×1350 `<canvas>` PNG card styled in the active theme, with download and Web Share API support (when available).
- **Synthesized WebAudio SFX** — all sound effects (blips, Mom ringtone, swipe, keep, mistake, combo chimes, chai sip, alarm, stamp) are generated in code with a persisted mute toggle.
- **Accessibility** — full keyboard play, high-contrast focus rings, and `prefers-reduced-motion` support.

---

## How to Play

1. **Title screen** — choose **Daily Cooked** (same seed for everyone on the current IST date) or a random seed, optionally switch theme / CRT / sound, then press **PLAY**.
2. **Practice card (first visit only)** — swipe the Reel Goblin demo ping **left** (or press `←`) to dismiss it, or skip it. (`?practice=1` forces it again.)
3. **Pick a coping move** before each day:
   - **Phone in another room (`phone_away`)** — 35% fewer pings reach you; real (`matters`) pings lose `1.8s` of fuse.
   - **Night-before plan (`night_plan`)** — spawns are slowed by `×2.2` during the first `8s`; calls in that window earn `×1.3` score.
   - **Study partner (`study_partner`)** — noise pings are halved; you start the day at `+5%` Cooked.
4. **Survive the round** — clear notifications before their fuse runs out. Active pings stack newest-first; if the shade hits `maxVisible`, the oldest card expires.
   - **Win the day** when all scheduled pings are spawned and resolved.
   - **Lose the run** if **Cooked** hits `100%` (`FULLY COOKED`) or **Sanity** hits `0%` (`SANITY LEFT THE CHAT`).
5. **Debrief (Days 1–6)** — see your right calls, cooked moments, best combo, day score, detected weak spot, roast, up to 4 **Why this ping?** reveals, and the status of tomorrow's prefetched roster.
6. **Result (Loss or Day 7 survived)** — get your verdict title, near-miss line, stats, weak spot, **Day-N / Day-7 Autopsy**, and share card.

### Controls

| Action | Pointer / Touch | Keyboard |
|---|---|---|
| Dismiss ping (`noise`) | Swipe **left or right** (`≥ 46px`, or quick flick `≥ 24px`) | `←` or `→` (targets oldest active ping) |
| Keep ping (`matters`) | Tap card (`< 10px` movement, `< 650ms`) | `Enter` or `Space` (targets oldest active ping) |
| Practice card (first visit) | Drag **left** (`≥ 48px`) | `←` |
| Sip chai (+5 Sanity, 10s cooldown) | Click / tap the **CHAI** mug | Focus button + `Enter` / `Space` |

> **Note:** On a normal round, **both** left and right pointer swipes dismiss a ping (`src/ui/round.ts`); only a tap (or `Enter` / `Space`) keeps it.

### Scoring & Progression

All tuning numbers live in `src/game/config.ts` and `src/content/titles.json`.

| Event | Score | Cooked | Sanity | Combo |
|---|---|---|---|---|
| Dismiss `noise` (correct) | `+10 × combo mult` | `−2` | — | `+1` |
| Keep `noise` (wrong) | `0` | `+12` | — | reset |
| `noise` expires | `0` | — | — | unchanged |
| Keep `matters` (correct) | `+30 × combo mult` | — | `+4` | `+1` |
| Swipe `matters` (wrong) | `0` | `+10` | `−14` | reset |
| `matters` expires (missed) | `0` | `+7` | `−9` | reset |
| Survive the day | `+100 + 5 × maxCombo` | — | — | — |
| Next morning | — | `60%` of yesterday's end Cooked (`+5` if `study_partner`) | `+10` (cap `100`) | reset |

- **Combo multiplier:** `1 + min(8, floor(combo / 4)) × 0.25` (max `3×` at 32 combo), displayed with stage labels `NICE` (4+), `FOCUSED` (8+), and `UNSTOPPABLE` (12+).
- **Alarm state:** triggers at `70%` Cooked.
- **Win titles:** **Remote-Ready** (`≥ 3000`), **Well Done** (`≥ 2300`), **Lightly Toasted** (`≥ 0`). Any loss is **Fully Cooked**.
- **Weak-spot detection (`src/game/weakspot.ts`):** weighted mistake heuristic with threshold **`2.0`**:
  - `mom_avoider` (swiped `1.6`, expired `1.3`)
  - `sir_avoider` (swiped `1.4`, expired `1.2`)
  - `urgent_bait` (kept fake urgent `1.2`)
  - `reel_addict` (kept reels/YouTube/Discord `1.0`)
  - `deadline_ghoster` (expired non-Mom matters `0.9`; also trims `0.6s` from matters fuses, floored at `2.0s`)

| Day | Label | Theme | Noise | Matters | Traps (disguised real) | Spawn gap | Fuse | Max visible |
|---|---|---|---|---|---|---|---|---|
| 1 | Monday | Syllabus PDFs and a dream | 9 | 5 | 1 (0) | 1350ms | 5.2s | 5 |
| 2 | Tuesday | The group chat wakes up | 9 | 5 | 1 (0) | 1250ms | 5.0s | 5 |
| 3 | Wednesday | 'Sir wants to see you' | 8 | 5 | 2 (1) | 1250ms | 4.8s | 5 |
| 4 | Thursday | Lab report due yesterday | 8 | 5 | 2 (1) | 1200ms | 4.6s | 5 |
| 5 | Friday | Everyone is suddenly urgent | 8 | 5 | 4 (2) | 1200ms | 4.2s | 5 |
| 6 | Saturday | Placement? Never heard of her | 8 | 5 | 4 (2) | 1150ms | 3.9s | 5 |
| 7 | Exam Week | Everything is due. Everyone is lying. | 10 | 5 | 5 (3) | 950ms | 3.4s | 6 |

---

## AI & Validation

- **Code decides truth:** `buildBaseSlots()` generates deterministic slots (`id`, `category`, `truth`, `sender_type`, `style`, `bias`) before any AI call. The AI only fills `sender`, `text`, `why`, `weak_spot_line`, `roast`, and `autopsy`.
- **Prefetching:** Day 1 always starts on the fallback pool. After each survived day, the browser prefetches Day `N+1` from `POST /api/notifications` while you read the debrief; if it isn't ready when you continue, the fallback roster is used immediately.
- **Provider chain (`config/providers.json`):** `groq` (`openai/gpt-oss-20b`) → `gemini` (`gemini-3.5-flash-lite`) → `openrouter` (`google/gemma-4-31b-it:free`) → built-in fallback. `omniroute` and `cerebras` are also defined in `config/providers.json` and can be added to `order`.
- **Budgets & retries:** `3s` timeout per request, `1` retry for transient errors (timeout, network, `429`, `5xx`, invalid JSON, validation failure), `9s` total budget. Hard HTTP errors (`400`, `401`, `403`, `404`, `422`) skip straight to the next provider. Serverless functions set `maxDuration = 10`.
- **Strict validation (`src/game/validate.ts`):** exact JSON keys and matching slot IDs, length caps (`sender` ≤ 24, `text` ≤ 80, `why` ≤ 140, `weak_spot_line` ≤ 120, `roast` ≤ 160, `autopsy` 40–420 chars), whitespace cleanup, and safety checks (no `<`, `>`, control chars, or blocked words). Request bodies are strictly validated (`400 bad_request:<reason>` on invalid input, `405` on non-`POST`).

---

## Tech Stack

- **Frontend:** Vite 6, TypeScript 5.8 (strict), plain DOM & CSS (no UI framework, no runtime npm dependencies)
- **Graphics & Audio:** Code-drawn pixel sprites rendered via `<canvas>` data URLs, 1080×1350 `<canvas>` share card, WebAudio synthesizer
- **Fonts:** Google Fonts (`Press Start 2P`, `VT323`, `Inter`, `Space Grotesk`) with local system fallbacks
- **Backend / API:** Vercel serverless functions (`@vercel/node`) at `/api/notifications` and `/api/autopsy`, mirrored locally by a Vite dev middleware
- **Testing & Tooling:** Vitest 3 (unit/integration + balance simulation), Playwright (`@playwright/test`) E2E & visual tests, GitHub Actions CI (Node 22)

---

## Run Locally

Requires **Node.js ≥ 20** (CI runs Node 22).

```bash
npm install
npm run dev          # http://localhost:5173 (game + local /api middleware)
```

Other scripts from `package.json`:

```bash
npm test             # 142 Vitest tests across 11 files (includes balance sim)
npm run sim          # Balance simulation table (tests/balance.test.ts)
npm run build        # Typecheck (tsc --noEmit) + production build to dist/
npm run preview      # Serve dist/ on http://localhost:4173 (no /api middleware)
npm run check:secrets  # Scan repo (and dist/) for key-shaped strings
npm run check:keys     # Check .env vars (set/missing) and ping configured providers
npm run check:live -- https://cooked.om-jha.com.np  # Smoke-check live page + /api routes
```

End-to-end & visual tests (starts its own Vite dev server on port **5176**):

```bash
npx playwright install chromium   # one-time browser install
npm run test:e2e                  # desktop play + mobile layout + visual specs
npm run test:e2e:ui               # interactive Playwright UI
npm run test:visual               # 4 themes × (390×844 mobile + 1280×800 desktop) → screenshots/
```

Dev-only URL hooks (stripped from production builds via `import.meta.env.DEV`): `?speed=3` (fast-forward up to `12×`), `?startDay=7` (jump to Boss Day), `window.__cookedState`, and `window.__cookedApp`. `?theme=<candy|berry|ocean|paper>`, `?crt=<on|off>`, and `?practice=1` work in any build.

---

## Environment Variables

All environment variables are **server-side only** and **optional**. The game runs 100% on the built-in fallback pool with none set. Copy `.env.example` to `.env` for local testing and never commit `.env`.

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | API key for Groq (primary provider in default `order`) |
| `GROQ_MODEL` | Optional model override for Groq (default in `config/providers.json`) |
| `GEMINI_API_KEY` | API key for Google Gemini (2nd in default `order`) |
| `GEMINI_MODEL` | Optional model override for Gemini |
| `OPENROUTER_API_KEY` | API key for OpenRouter (3rd in default `order`, `:free` default model) |
| `OPENROUTER_MODEL` | Optional model override for OpenRouter |
| `OMNIROUTE_BASE_URL` | Base URL (including `/v1`) for an OpenAI-compatible OmniRoute endpoint (not in default `order`) |
| `OMNIROUTE_API_KEY` | API key for OmniRoute (not in default `order`) |
| `OMNIROUTE_MODEL` | Optional model override for OmniRoute |
| `CEREBRAS_API_KEY` | API key for Cerebras (not in default `order`) |
| `CEREBRAS_MODEL` | Optional model override for Cerebras |

Keys are never prefixed with `VITE_`, never bundled into the client, and never logged or returned in API responses or error strings. `npm run check:keys` reports only `set`/`missing` and `OK`/`FAILED` (no HTTP codes, keys, or bodies).

---

## Project Structure

```text
api/
  notifications.ts, autopsy.ts   Vercel POST serverless functions (maxDuration: 10)
  _lib/ai.ts                     Provider chain, timeouts, retries, budget
  _lib/core.ts                   Shared request handlers (used by Vercel & Vite dev)
  _lib/prompts.ts                System prompts and user payloads
config/
  providers.json                 Default provider order, models, timeouts, headers
docs/
  QA.md                          Recorded QA log
e2e/
  play.e2e.ts                    Full win/loss gameplay E2E tests
  mobile.e2e.ts                  Mobile viewport (Pixel 7) E2E test
  visual.e2e.ts                  4 themes × mobile/desktop visual checks
public/
  favicon.svg, apple-touch-icon.png, icon-192.png, icon-512.png
  robots.txt, sitemap.xml, site.webmanifest
  thumbnail.png, thumbnail@2x.png
  screenshots/                   Static screenshots referenced by metadata
screenshots/                     Generated output of `npm run test:visual`
scripts/
  load-env.mjs                   Quiet .env loader (no value logging)
  check-keys.mjs                 Local env presence + provider smoke check
  secrets-check.mjs              Scans repo & dist/ for key-shaped tokens
  verify-live.mjs                Post-deploy check against page + /api routes
  make-thumbnail.mjs             Renders 1200×630 and 2400×1260 thumbnails plus PNG icons
src/
  main.ts                        Theme/CRT setup, mount App
  storage.ts                     localStorage helpers (best, streak, settings)
  styles.css                     Base styles + 4 [data-theme] pixel palettes + CRT overlay
  ai/client.ts                   Browser /api client, validation, local fallback
  audio/sfx.ts                   WebAudio synthesizer
  content/                       pings (66), roasts (24), roastsClean (6),
                                 autopsies (5), autopsiesWin (4), copings (3),
                                 senders (9), themes (4), weakspots (6), titles, boss, bubbles
  game/                          config, engine, fallback, payload, rng, scoring,
                                 slots, types, validate, weakspot
  ui/                            app, round, meta, shareCard, sprites, theme
tests/                           11 Vitest files (142 tests): api, balance, client,
                                 content, engine, revamp, rng, scoring, slots,
                                 validate, weakspot (+ helpers.ts)
.github/workflows/ci.yml         CI: check:secrets → test → build (Node 22)
index.html                       Entry HTML and SEO/structured data metadata
playwright.config.ts             Playwright projects (desktop, mobile, visual; port 5176)
tsconfig.json                    Strict TypeScript configuration
vercel.json                      Response headers (noindex for /api, manifest MIME, nosniff)
vite.config.ts                   Vite config + local /api dev middleware
```

---

## Deployment

Deployed on **Vercel** at **[https://cooked.om-jha.com.np](https://cooked.om-jha.com.np)**:

- Framework preset: **Vite** (`npm run build`, output `dist/`).
- `api/notifications.ts` and `api/autopsy.ts` are deployed as serverless functions.
- `vercel.json` sets `X-Robots-Tag: noindex, nofollow` on `/api/*`, `application/manifest+json; charset=utf-8` on `/site.webmanifest`, and `X-Content-Type-Options: nosniff` on all routes.
- Add desired API key variables (without `VITE_`) in Vercel **Project Settings → Environment Variables** for live AI mode; without them the app runs in `AI: fallback` mode.
- After deploy, verify with:

```bash
npm run check:live -- https://cooked.om-jha.com.np
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm run check:secrets`, `npm test`, and `npm run build` on pushes to `main` and pull requests.

---

## Team & License

Developed by **Om Jha**, **Prasamsa Risal**, and **Rakhi Shah**.

Released under the [MIT License](LICENSE) (`Copyright (c) 2026 Om Jha`).
