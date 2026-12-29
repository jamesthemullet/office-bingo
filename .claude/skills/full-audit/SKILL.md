---
name: full-audit
description: Run a full audit of Office Bingo (Astro pages plus a Cloudflare Worker API and D1) covering test coverage, accessibility, performance, SEO, responsive/UX, security, roadmap and README alignment, code quality. Appends findings to a persistent AUDIT.md checklist in the repo (existing checked-off items are preserved). Use when the user asks to audit, review the health of, or find improvements for the whole app — not for reviewing a single PR/diff (use /code-review for that).
---

# Full site audit

Produces a health report for **Office Bingo**: a daily bingo game about work and commuting. Astro builds the static pages (`src/pages/`), a
Cloudflare Worker serves `/api/*` (`src/worker/`), shared rules are in `src/shared/`, and data is in D1
(`migrations/`). Players are anonymous, known only by the `player_id` cookie.

This is not a PR review. CI already runs lint, type-check, tests and a build on every PR, so **don't re-check whether the app
builds or passes CI**. Look for what a single PR's checks miss.

These notes describe the repo as it was in December 2026. If the code disagrees with them, trust the
code, and mention it in your summary so this file can be updated.

## Is it ready for an audit?

An audit is worth running once a Player can get a Card, mark it and share it, and Suggestions work.
Check `ROADMAP.md` first. If the app isn't there yet, tell the user what's missing and ask whether to
go ahead anyway. Never report a feature that is still unticked on the roadmap as a finding.

## Output

Findings live in **`AUDIT.md`** at the repo root, a checklist that grows with each run:

- There is one `## <n>. <Category>` section per category below, in the same order, each a flat
  checklist (`- [ ] **[severity]** finding text (found: YYYY-MM-DD)`).
- **Before writing anything**, read the whole of `AUDIT.md`, or create it from the template below.
- If a finding is already listed, **don't add it again**, and leave the existing line as it is.
- Re-check every open item. If one no longer reproduces, check it off and add
  `(resolved: YYYY-MM-DD, verified during audit)`. Don't delete it.
- **Never touch a line that's already checked off (`- [x]`).**
- Add new findings to the bottom of their section.
- Add a line to `## Run log` with the date, the number of findings per severity and the number resolved.
- Don't renumber, reorder or rewrite anything else.

Don't change application code during the audit. The only file you edit is `AUDIT.md`.

### `AUDIT.md` template

```markdown
# Site Audit

Living checklist maintained by the `/full-audit` skill. Findings are added, never rewritten. Check an
item off (`- [x]`) once it's fixed.

## Run log

- YYYY-MM-DD — initial audit

## 1. Test coverage

## 2. Accessibility

## 3. Performance

## 4. SEO / metadata

## 5. Responsive / UX

## 6. Security

## 7. Roadmap and README alignment

## 8. Code quality
```

## How to run it

Work through the categories below. If you split them between subagents, have each one report back as
text, and write `AUDIT.md` yourself in one pass at the end. Do everything that needs a browser
(`claude-in-chrome`) in one go.

To run the app: `yarn wrangler d1 migrations apply office-bingo --local`, then `yarn preview` (`yarn dev` serves
pages only, without the API).
Stop anything you started when you're done. Never read or change `.env` files, add secrets, or write
to a production database. If something can't be checked, say so in the run log.

### 1. Test coverage

- Run `yarn test`, then list the files in `src/worker/` and `src/shared/` with no or thin tests.
- Playwright is set up. Say which flows have no spec: onboarding, playing a Card, sharing, suggesting and voting, and admin.
- Dates: the daily Card changes at the right time, including clock changes and weekends.

### 2. Accessibility

- Check every page with axe or Lighthouse.
- Check the Card by hand: keyboard marking, whether marked cells and Bingo are announced, and marks not shown by colour alone. Celebrations respect `prefers-reduced-motion`.

### 3. Performance

- Lighthouse and Core Web Vitals on a mid-range phone profile, since people play on their commute.
- D1 queries per request, and indexes for dealing Cards and listing Suggestions.

### 4. SEO / metadata

- Title, description, share image, sitemap and robots.txt. Admin pages are `noindex`.

### 5. Responsive / UX

- The Card at ~320px as well as ~375px, long Square text, tap target size, a slow or lost connection, and the weekend screen.

### 6. Security

- The Player cookie: `HttpOnly`, `Secure`, `SameSite`, and IDs that can't be guessed.
- Every `/api/*` route: input checks, cross-site requests, and a Player reaching another Player's Card.
- Suggestions and votes: rate limits, vote stuffing with new cookies, and text that's escaped everywhere, admin included.
- Admin: `ADMIN_SECRET` checked safely, short-lived cookie, limits on guessing.
- Response headers on the live site, and `yarn audit`.

### 7. Roadmap and README alignment

- Ticked items in `ROADMAP.md` really are live, and "Decisions so far" is followed. Terms match `GLOSSARY.md`. The privacy page matches what's stored.

### 8. Code quality

- Validation or SQL repeated across `src/worker/`, and request bodies or D1 rows cast to types without checks.
- Loose typing, magic values, very long functions, commented-out code, and TODOs nobody is tracking.

## Notes

- **Start every finding with a severity**, straight after the checkbox: `**[blocker]**`, `**[high]**`,
  `**[medium]**` or `**[low]**`.
  - `[blocker]`: exploitable now, loses or leaks data, or breaks a main user flow.
  - `[high]`: a real security, accessibility or functional problem that real users will hit.
  - `[medium]`: worth fixing, but limited in effect or easy to work around.
  - `[low]`: tidy-ups, nice-to-haves and extra test coverage of low-risk code.
  When unsure between two, pick the lower one and say why.
- This is a personal project, so keep findings in proportion. Don't recommend large-scale tooling.
- Give a route, `file:line` or screenshot for every finding. No vague "could be improved" entries.
- **Every item must be reviewable as one small PR.** Split anything bigger into separate lines, such as
  one per page or one per flow.
- When you finish, check for open "AUDIT.md complete – re-run" issues
  (`gh issue list --state open --search "AUDIT.md complete in:title"`). This run makes them out of
  date, so list them in your summary for the user to close. Don't close them yourself.
