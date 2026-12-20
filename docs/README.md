---
title: Docs index
updated: 2026-12-20
---

# Little Da Vinci frontend docs

Read this before implementing, then open only what the task needs.

## Always

- [Invariants](02-constraints/invariants.md): rules that must never be broken.

## When your task touches…

| Area                                                        | Read                                                                                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Structure, a new module, rendering, data flow               | [Architecture overview](01-architecture/overview.md)                                                                |
| A decision already made (new dependency, pattern, boundary) | [ADRs](adr/), start from [the template](adr/_template.md)                                                           |
| Tests and the commands to run                               | [Testing](04-conventions/testing.md)                                                                                |
| Branches, commits, pull requests, deployment                | [Git workflow](04-conventions/git-workflow.md)                                                                      |
| Anything that behaves unexpectedly                          | [Known pitfalls](06-agent-guide/known-pitfalls.md)                                                                  |
| Secrets, `pnpm dev`, production secrets                     | [Local SOPS guide](sops-local.md), [full secrets guide](secrets/SECRETS.md)                                         |
| The homepage plane animation                                | [Performance spec](flight-animation-perf-spec.md), [scroll overshoot spec](flight-scroll-overshoot-spec.md)         |
| GitHub issues, triage labels, domain vocabulary             | [Issue tracker](agents/issue-tracker.md), [triage labels](agents/triage-labels.md), [domain docs](agents/domain.md) |
| A build in progress                                         | `plans/<BUILD_ID>/`, see [Plans](plans/README.md)                                                                   |
| Current behaviour of a feature                              | [Feature tests](test-cases/README.md)                                                                               |

Domain vocabulary goes in `GLOSSARY.md` at the repo root, created when the first term
is settled (see [domain docs](agents/domain.md)).

## Status markers

- An ADR is binding only with `status: Accepted`.
- A feature test describes current behaviour only while `status: active`.
- The two flight specs record past work. Their `src/lib/…` paths are now
  `src/features/home/…`.

Descriptions (architecture, pitfalls) follow the code. Invariants and ADRs lead it: when
code conflicts with one, fix the code or change the decision deliberately.
