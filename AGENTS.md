# js-config

Shared JS/TS tooling config for the owner's projects: ESLint, Prettier, TypeScript and knip,
published as the workspace package `@master/js-config`. Apps consume it as a git submodule under
`packages/js-config`. The repo is public.

## Read first

- `README.md`: how a repo wires it in, what the ESLint config enforces, and the traps.
- `package.json` (`exports`): the public interface. Renaming an export breaks every app.
- `src/eslint.js`: the rules.

## Plans and tickets

Plans, tickets and status live in Notion, under "Personal projects and tickets". This repo's page
is https://app.notion.com/p/41f3d2146787818591def3c9984c91b0. Find the ticket before you start.
There is no changelog in this repo.

## Checks

What `.github/workflows/ci.yml` runs for each package under `sample/`:
```sh
pnpm install --frozen-lockfile
pnpm --filter @master/js-config-sample-<sample> run lint
pnpm --filter @master/js-config-sample-<sample> run format:check
pnpm --filter @master/js-config-sample-<sample> run typecheck
pnpm --filter @master/js-config-sample-web run knip   # web only
```

## Conventions

- `eslint`, `prettier`, `typescript` and `knip` stay the consumer's own dependencies; only the
  plugins they load ship here (`README.md` says why).
- A change reaches an app when it bumps its submodule, so a rule that starts failing lands in
  each app on its next bump. Check it against the samples first.

## Docs

- Docs do not restate config. Name the file instead of copying versions, rule values or counts.
- Change a doc in the same commit as the change that makes it wrong. If a Notion page describes
  what you changed, update it in the same session.
- A comment says why, never what.
