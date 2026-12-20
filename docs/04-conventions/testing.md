---
title: Testing
updated: 2026-12-20
# Read by the vinci skills and agents: they run exactly these. "" = none yet.
commands:
  preflight: ''
  setup: 'pnpm install --frozen-lockfile'
  lint: 'pnpm lint'
  format: 'pnpm format:check'
  typecheck: 'pnpm check'
  unit: 'node --test "src/**/*.test.ts"'
  build: 'pnpm build'
  feature: ''
  # Inside a goal: only the given test files ({files}).
  unit_scoped: 'node --test {files}'
  # Only the test files a build adds or changes.
  unit_new: 'node --test {files}'
  feature_scoped: ''
---

# Testing

## Expectations

- New or changed logic has unit tests.
- `lint`, `format`, `typecheck`, `unit` and `build` pass before a pull request is opened.
- CI runs lint, type check and build only, on pull requests and on `main`. It does **not** run
  unit tests or the format check, so run them locally.

## Unit tests

- Node's built-in runner (`node:test`, `node:assert/strict`), next to the source as
  `<name>.test.ts`.
- Node runs the TypeScript directly, without Astro or Vite. The tested module and everything it
  loads must use relative imports with the `.ts` extension, not `@/…`, and must not load
  `astro:*` or `cloudflare:*` modules. `src/features/auth/ability.ts` is an example.
- `docs/test-cases/unit-tests/<BUILD_ID>.md` maps unit tests to the goals of a build.

## Feature tests

Specified as Gherkin in `docs/test-cases/feature-tests/`. There is no end-to-end framework yet:
choosing one is an architectural decision (an ADR), which then fills `feature` and
`feature_scoped` above. Until then a feature test is `automation: manual`, or is automated as a
unit test with its FT ID in the test name.
