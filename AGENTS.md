# AGENTS.md — guidance for Amp agents working in this repo

## Toolchain

- Node.js 24.x (LTS) and pnpm 10.33.2 (pinned via `packageManager` in package.json).
- Orbs ship Node 20; `.agents/setup` upgrades to Node 24 automatically.
- Framework: Astro 7 (static output for Cloudflare) with Svelte + MDX integrations,
  Tailwind CSS v4.

## Commands

- `pnpm install --frozen-lockfile` — install dependencies
- `pnpm dev` — local dev server
- `pnpm build` — production build (static export for Cloudflare)
- `pnpm check` — Astro/TypeScript typecheck (no secrets needed)
- `pnpm lint` — oxlint + eslint + `astro check` + vinyl cover validation + oxfmt
- `pnpm format` / `pnpm format:check` — oxfmt (including Astro and Svelte)
- `pnpm lint:fix` — oxlint --fix + eslint --fix

## Secrets and the build

`pnpm build` requires `CONTRIBUTIONS_TOKEN` and network access:
`src/components/github-contributions.astro` fetches GitHub contributions while
rendering the home page, and fails the build if the token is missing or the
request fails. `DISCOGS_TOKEN` is optional and used only by `pnpm vinyls:sync`.

Variables are declared in `.env.schema` and loaded by Varlock; local values go in
the gitignored `.env.local`. The vinyl collection and its cover artwork live
locally under `src/content/vinyls` and `src/assets/vinyls`.

There is no test suite; `pnpm check` + `pnpm lint` are the verification gates
(CI runs `pnpm env:check`, `pnpm lint`, then `pnpm build`).

## Conventions

- Use Conventional Commits with sentence-case commit messages. Enforced via
  commitlint (`.husky/commit-msg`).
- lint-staged runs on pre-commit (`.husky/pre-commit`).
