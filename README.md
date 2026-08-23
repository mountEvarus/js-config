# js-config

Shared JS/TS tooling config for the personal projects: ESLint, Prettier, TypeScript and knip.
Sibling to [android-config](https://github.com/mountEvarus/android-config) and
[go-config](https://github.com/mountEvarus/go-config), consumed the same way: as a git submodule
under `packages/`.

Public on purpose. Nothing here is secret, and a public submodule needs no token to clone.

```
src/eslint.js        the base, react and reactNative flat configs
src/prettier.js      the Prettier config
src/knip.js          the cssCompiler helper
tsconfig/            base, react and react-native compiler options
sample/              three minimal packages that prove all of it still works
```

## Adding it to a repo

```bash
git submodule add https://github.com/mountEvarus/js-config.git packages/js-config
```

`pnpm-workspace.yaml`:

```yaml
packages:
  - packages/js-config
  - web
```

Then depend on it from each surface that uses it, and provide the tools yourself:

```json
{
  "devDependencies": {
    "@master/js-config": "workspace:*",
    "eslint": "9.39.4",
    "knip": "5.88.1",
    "prettier": "3.8.1",
    "typescript": "5.9.3"
  }
}
```

This package ships the ESLint plugins as dependencies but **not** `eslint`, `prettier`,
`typescript` or `knip` themselves. Those stay the consumer's, so a repo upgrades its own tools on
its own schedule and never ends up resolving two copies of ESLint in one install.

## Wiring a surface

`eslint.config.js`, one of the three configs:

```js
import { react } from '@master/js-config/eslint'

export default [...react]
```

`base` has no framework assumptions. `react` adds React, hooks and browser globals.
`reactNative` adds React, hooks, `eslint-plugin-react-native` and Node globals instead of browser
ones, and comes in through its own export:

```js
import { reactNative } from '@master/js-config/eslint-react-native'

export default [...reactNative]
```

`prettier.config.js`:

```js
export { default } from '@master/js-config/prettier'
```

`tsconfig.json`, matching the ESLint config you picked:

```json
{
  "extends": "@master/js-config/tsconfig/react.json",
  "include": ["src"]
}
```

`knip.config.ts`, where `cssCompiler` pulls npm package references out of CSS `@import`
statements so a Tailwind entry stylesheet does not read as an unused dependency:

```ts
import { cssCompiler } from '@master/js-config/knip'

import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  compilers: { css: cssCompiler },
  entry: ['src/**/*.css', 'tests/**/*.test.{ts,tsx}'],
  project: ['src/**/*.{ts,tsx,css}', 'tests/**/*.{ts,tsx}'],
}

export default config
```

## What the ESLint config enforces

`base` is `js.configs.recommended` plus `typescript-eslint`'s `strictTypeChecked`, with Prettier's
conflicting rules switched off on top. Type-aware linting is on via `projectService`, so the rules
that need type information actually run rather than silently doing nothing.

On top of that:

- **Complexity guardrails** as warnings, not errors: cyclomatic complexity 12, depth 4, 4
  parameters. Warnings guide a refactor instead of blocking a commit, and a repo that runs
  `--max-warnings 0` in CI decides for itself how strict that ends up being.
- **Clean code** as errors: no `console`, `eqeqeq` (with `null` exempt), sorted object keys,
  `prefer-const`, no nested or unneeded ternaries, no parameter reassignment, no inline comments.
- **Naming conventions**, which need type information: booleans read as predicates
  (`is`/`has`/`should`/`can`/`did`/`will` + PascalCase), types and classes PascalCase, parameters
  camelCase with a leading underscore allowed for the unused ones.
- **Type style**: `type` over `interface`, `import type` as a separate statement, explicit return
  types on declared functions, no non-null assertions.
- **Import order**, alphabetised, with a blank line between groups and `@/**` treated as internal.

`react` and `reactNative` add a function length limit of 60 lines, or 120 in a `.tsx`, because
components are legitimately longer than utilities. The React Native plugin predates ESLint 9, so
it goes through `@eslint/compat`'s `fixupPluginRules` rather than being applied directly.

Both framework configs also draw an **architectural boundary**: files under `src/pages/**`,
`src/components/**` and `app/**` may not call React Query directly or import `@/lib/api` at
runtime. Server interaction belongs in `hooks/api/`. Type-only imports are still allowed. A repo
that does not use that layout can drop the rule in its own config.

## Things that will bite you

**Every surface needs its own `tsconfig.json` at its own root.** `projectService` resolves the
nearest one, and a file that no `include` covers fails to lint at all:

```
Parsing error: mobile/src/Screen.tsx was not found by the project service.
Consider either including it in the tsconfig.json or including it in allowDefaultProject.
```

This is why `web/` and `mobile/` are separate workspace packages rather than two directories
sharing one tsconfig. It is also why the sample is split three ways.

**Keep `knip.config.ts` out of your tsconfig `include`.** It imports `cssCompiler` from a plain
`.js` file with no type declarations, so a typecheck that covers it fails with `TS7016: Could not
find a declaration file for module '@master/js-config/knip'`.
ESLint still lints it: `*.config.ts` and `*.config.js` are matched by `allowDefaultProject` and
checked without the type-aware rules, which is exactly what you want for a file that sits outside
the project graph.

**Prettier assumes `./src/styles.css`** for `tailwindStylesheet`, which is where most of these
repos keep their Tailwind entry. A repo that keeps it elsewhere overrides the one key:

```js
import base from '@master/js-config/prettier'

export default { ...base, tailwindStylesheet: './src/styles/global.css' }
```

A surface with no stylesheet at all, such as a React Native app, needs no override.

**Path filters in a consuming workflow must name the submodule without `/**`.** A submodule bump
changes the gitlink path itself, and a `/**` pattern needs a segment beneath it, so
`packages/**` never matches and the app takes a config update without ever rebuilding:

```yaml
paths: ['web/**', 'packages/js-config', '.github/workflows/build.yml']
```

## The sample

`sample/web`, `sample/mobile` and `sample/node` are three minimal packages wired to the real
exports through the workspace, one per ESLint config. Between them they exercise all seven
exports. CI runs lint, format, typecheck and, for web, knip against each on every push and pull
request.

They exist so that a broken `exports` path, a plugin that stops loading under a new ESLint, or a
rule that starts crashing shows up here rather than in thirteen app repos at once.

```bash
pnpm install
pnpm --filter @master/js-config-sample-web run lint
```
