# Roadmap — Office Bingo

A daily bingo game made of the annoying things that happen on the way to work and at work. Every weekday each **Player** gets a 3×3 **Card** matched to their **Profile**, **Marks** things off as they happen, and suggests and votes on new **Squares**. The words in bold are defined in [GLOSSARY.md](./GLOSSARY.md). Use them in code, PRs and copy.

## How to read this

- **Mise en place** is the setup only you can do: accounts, secrets, tokens. Anything that blocks a PR is listed here first.
- **Go live** is everything needed to launch, in order. Each checkbox is one PR unless it says otherwise. Tick the box in the same PR that does the work.
- 👤 marks a step only you can do, such as a dashboard task or a review.
- **Next** and **Later** come after launch.

## Ground rules

- Stack: Astro (static pages) and a Cloudflare Worker for `/api/*`, a D1 database, yarn, Biome, Vitest and Playwright. It's deployed to Cloudflare Workers, not Vercel.
- Pure logic (dealing, voting rules, validation) lives in plain functions with unit tests. API routes get tests too.
- Keep PRs small: one checkbox each, green CI, no unrelated changes.

## Decisions so far

- **Card**: 3×3 with the **Free Square** in the centre, holding 3 commute Squares and 5 office Squares. Where enough exist, at least 2 commute and 3 office Squares are specific to the Player's **Profile**. The rest are general. Each Player gets their own Card, and it's fixed for the day.
- **Days**: weekdays only, in the Player's local time. Weekends show "Go home." Bank holidays are ignored for now.
- **Profile**: one or more **Commute Modes** (Train or Tube, Bus, Car, Bike, Walk) and one **Job Type** (Engineering, Design, Product, Marketing, Sales, Customer support, Finance, HR / People, Operations, Management, Other). Changing it re-deals today's Card if nothing is Marked yet. Otherwise the change applies from the next Card.
- **Players**: anonymous and known by a cookie, with a Player record created when onboarding finishes. Profiles, Cards and Marks are stored in D1. The game tells Players plainly that a new browser means starting fresh.
- **Suggestions**: only Players can suggest or vote. The suggester picks the **Audience** and counts as one upvote. A Suggestion joins the **Pool** at a **Score** of 5 and is dropped at −3. Each Player can make 5 Suggestions a day. New Squares are dealt from the next day.
- **Moderation**: an admin page behind a secret, where you can delete or edit any Square and its Audience.
- **Privacy**: a short privacy page. The only cookie is essential, so there's no cookie banner. Cloudflare Web Analytics is cookieless.

## Mise en place

- [ ] 👤 Run `wrangler login` on your machine.
- [ ] 👤 Run `wrangler d1 create office-bingo` and put the printed `database_id` in `wrangler.jsonc`. Claude can do this once you're logged in.
- [ ] 👤 Create a Cloudflare API token with Workers Scripts: Edit and D1: Edit. Add it to the repo as the `CLOUDFLARE_API_TOKEN` secret, and add your account ID as the `CLOUDFLARE_ACCOUNT_ID` secret.
- [ ] 👤 Pick an admin secret and store it with `wrangler secret put ADMIN_SECRET`.
- [ ] 👤 Turn on Cloudflare Web Analytics for the site and note the beacon token.

## Go live

### A. Foundations

- [x] Scaffold: Astro, a Worker entry that serves static assets and handles `/api/*`, `wrangler.jsonc` with the D1 binding, Biome, Vitest, TypeScript config, `.gitignore` and a README with dev and deploy commands.
- [x] CI: a GitHub Actions workflow that runs lint, typecheck and unit tests on every PR.
- [x] Deploy: a workflow that, on merge to `main`, builds, applies D1 migrations and runs `wrangler deploy`. Needs the API token from Mise en place.

### B. Data model

- [x] Shared constants module: the Commute Mode and Job Type lists, the Score thresholds (5 and −3), the daily Suggestion limit (5) and the Card shape (3 commute, 5 office). Includes tests.
- [x] Migration: `squares` (text, duplicate-check key, commute or office, status, Score, suggested by, created and approved times), `square_audiences` (a Commute Mode or Job Type per row, or "any") and `votes` (one per Player per Suggestion).
- [x] Migration: `players` (anonymous ID, Commute Modes, Job Type, created time), `cards` (Player, date, the 8 Square IDs in grid order) and `marks` (Card, cell, marked time).

### C. Starter Squares

- [x] A seed migration with about 90 starter Squares and their Audiences: general commute and general office ones, plus about 5 for every Commute Mode and about 5 for every Job Type, so every Profile gets a full Card on day one.
- [ ] 👤 Review the starter Squares: cut, edit or add before launch.

### D. Players and onboarding

- [x] Player cookie: the Worker issues and reads an anonymous Player ID (HttpOnly, Secure, SameSite=Lax). Includes tests.
- [x] Profile API: `PUT /api/profile` creates the Player when onboarding finishes and updates the Profile afterwards, with validation against the constant lists. `GET /api/profile` reads it back. Includes tests.
- [x] Onboarding screen with two steps, "How do you get to work?" (pick any) and then "What do you do?" (pick one). It has a "Skip, just give me a card" link (a Player with "any commute" and "Other"), plus the no-sign-up line: "No sign-up needed. Your card lives in this browser. Clear your cookies or switch device and you'll start fresh."
- [ ] Edit Profile: reachable from the Card page, using the same two steps. It re-deals today's Card if nothing is Marked, and otherwise says the change starts tomorrow. Includes API tests for both cases.

### E. The Card

- [ ] Dealing as a pure function: seeded by Player and date, 3 commute and 5 office Squares, at least 2 and 3 Profile-specific where possible, topped up with general Squares, and excluding Squares that joined the Pool today. Includes tests for every rule and for a thin Pool.
- [ ] `GET /api/card?date=YYYY-MM-DD`: returns today's stored Card, or deals and stores one on the first request. It returns a "weekend" response on Saturday and Sunday, and rejects dates more than a day from server time. Includes tests.
- [ ] `PUT /api/card/marks/:cell`: Mark or unmark a cell on today's Card. Includes tests.
- [ ] Card page: the 3×3 grid, tap to Mark, a **Bingo** and **Full House** celebration, a link to edit your Profile and the no-sign-up line.
- [ ] Weekend screen: "Go home."
- [ ] Share button: copies the emoji grid and the Bingo count, using the native share sheet on phones.

### F. Suggestions and voting

- [ ] `POST /api/suggestions`: Players only. It validates the text (4–70 characters), category and Audience, checks for duplicates, applies the daily limit of 5 and adds the suggester's upvote. Includes tests.
- [ ] `GET /api/suggestions`: open Suggestions, with ones matching the Player's Profile first and a `?all=1` option for everything. Includes the Player's own vote. Includes tests.
- [ ] `POST /api/suggestions/:id/vote`: Players only. The value is 1, 0 or −1. It recounts the Score in the same transaction, moves the Suggestion into the Pool at 5 or drops it at −3, and closes voting once that happens. Includes tests.
- [ ] Suggest and vote page: a form (text with a character counter, commute or office, and "Who gets this?" for the Audience), the Suggestions list with up and down buttons, a "show all" toggle and a "Score 3/5" progress label.

### G. Admin

- [ ] Admin sign-in: checks `ADMIN_SECRET` and sets a short-lived admin cookie. Includes tests.
- [ ] Admin API: list Squares and Suggestions newest first, edit text and Audience, delete. Includes tests.
- [ ] Admin page at `/admin`, marked noindex.

### H. Launch

- [ ] Privacy page: what's stored (Player ID, Profile, Cards, Marks, Suggestions, votes), why, and how to ask for it to be deleted.
- [ ] Cloudflare Web Analytics beacon.
- [ ] Page titles, description and Open Graph tags, a favicon and a 404 page.
- [ ] Playwright smoke tests in CI: onboarding → Card → Mark a Line → Bingo, and suggest → vote.
- [ ] 👤 Play it on the live workers.dev URL for a few weekdays, then share it.

## Next

- [ ] Sign-in with an email magic link, so a Profile, Cards and votes follow you across devices. The anonymous Player is merged into the account.
- [ ] Stats: "63% of train commuters got 'Train cancelled' today", the most-Marked Squares, and streaks.
- [ ] A mission-control connector: Players, new Players, Suggestions and votes.
- [ ] A custom domain.

## Later

- [ ] Office groups: private Pools and votes for a team, joined with an invite code.
- [ ] Share image: an Open Graph picture of your Card for social posts.
- [ ] UK bank holidays as "Go home." days.

## Shipped

Nothing yet.

## Yarn 4 migration — _Tech debt_

Yarn 1 is frozen (security fixes only), and Cloudflare Workers Builds defaults to Yarn 4. Until this
is done, a Cloudflare build needs `"packageManager": "yarn@1.22.22"` to stay on Yarn 1. Migrate the repo.
**Wait until the trial run in croydon-chicken-mile has landed cleanly**, then follow the same steps.

- [ ] Switch to Yarn 4 in one PR: `corepack enable` + `yarn set version stable`; add `.yarnrc.yml` with
      `nodeLinker: node-modules` (not Plug'n'Play); set `packageManager` to the exact Yarn 4 version; replace
      glob `resolutions` keys (`**/pkg` → `pkg`); regenerate `yarn.lock`; in CI run `corepack enable`
      before install and change `--frozen-lockfile` to `--immutable`. The lockfile diff is big but mechanical,
      so keep everything else out of this PR. Check that install, build, lint and tests pass locally and on the
      hosting build.
- [ ] Update docs and scripts for Yarn 4 commands (`yarn upgrade` → `yarn up`, README setup steps).
