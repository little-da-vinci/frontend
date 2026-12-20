---
title: Git workflow
updated: 2026-12-20
---

# Git workflow

## Branches

| Branch             | Role                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `main`             | Production. Every push to it runs `.github/workflows/deploy.yml`, which deploys to Cloudflare Workers                                                                                |
| `build/<BUILD_ID>` | One piece of work done with the vinci skills, created by a person from `main`. `BUILD_ID` is any name made of letters, digits, `.`, `_`, `-`; it also names `docs/plans/<BUILD_ID>/` |

Other work may use other branch names (`feat/…`, `fix/…`).

## Delivery

1. Everything of one build (docs, code, tests) is committed on its branch and reaches `main`
   through **one pull request**.
2. `.github/workflows/preview.yml` deploys each pull request and comments the preview URL on it.
   Acceptance testing happens there, **before** the merge.
3. A person merges the pull request; this deploys it. A problem found later is a new branch.

## Commits: Conventional Commits

`<type>(<scope>)!: <description>`, with type `feat`, `fix`, `perf`, `refactor`, `improve`,
`docs`, `test`, `build`, `ci`, `chore`, `style` or `revert`.

A commit for a goal of a plan carries the trailer `Refs: <BUILD_ID>/G-NN` in the last
paragraph, in one block with `Co-Authored-By:` and any other trailer.

## Pull request checklist

- [ ] No invariant in `docs/02-constraints/invariants.md` is violated
- [ ] An architectural decision has an ADR in `docs/adr/`
- [ ] Docs match the new behaviour
- [ ] The commands in `docs/04-conventions/testing.md` pass
