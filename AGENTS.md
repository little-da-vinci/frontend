## Before you implement anything

Read `docs/README.md` first: it says which document to open for the task. The rules in `docs/constraints/invariants.md` must never be broken. If a task would break one, or reverse an accepted ADR, stop and raise it. These documents are local and git-ignored: a fresh clone does not have them.

## How work is delivered

Work done with the local `vinci:*` skills follows Vinci SDD: on a `build/<BUILD_ID>` branch created by a person, `/vinci:requirement` → `/vinci:plan` → `/vinci:architect` → `/vinci:build`, which opens one pull request into `main`. Merging to `main` deploys to production. Branch and commit rules: `docs/conventions/git-workflow.md`. Test commands: `docs/conventions/testing.md`.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Agent skills

### Issue tracker

Issues and specs live as GitHub Issues in `little-da-vinci/frontend` via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage label mapping (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root, created lazily as needed). See `docs/agents/domain.md`.
