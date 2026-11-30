# Office Bingo

A daily bingo game made of the annoying things that happen on the way to work and at work. See [ROADMAP.md](./ROADMAP.md) for the plan and [GLOSSARY.md](./GLOSSARY.md) for the terms used in code and copy.

Astro (static pages) plus a Cloudflare Worker for `/api/*`, a D1 database, deployed with wrangler. Use yarn, not npm.

## Develop

```sh
yarn install
yarn dev        # Astro dev server (pages only)
yarn preview    # build, then run the Worker + assets + local D1 with wrangler
```

## Check

```sh
yarn lint       # Biome
yarn ts-check   # astro check + Worker typecheck
yarn test       # Vitest
```

## Deploy

```sh
yarn wrangler login
yarn wrangler d1 create office-bingo   # put the printed database_id in wrangler.jsonc
yarn wrangler secret put ADMIN_SECRET
yarn deploy
```

Merging to `main` deploys automatically (`.github/workflows/deploy.yml`): it builds, applies D1 migrations with `wrangler d1 migrations apply office-bingo --remote`, then runs `wrangler deploy`. It needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets, and a real `database_id` in `wrangler.jsonc`.
