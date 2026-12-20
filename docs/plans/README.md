---
title: Plans
updated: 2026-12-20
---

# Plans

One folder per version, `BUILD_ID/`, created by the Vinci SDD skills on the
version's `build/BUILD_ID` branch:

| File              | Written by           | Content                                                                                                 |
| ----------------- | -------------------- | ------------------------------------------------------------------------------------------------------- |
| `requirement.md`  | `/vinci:requirement` | Approved requirement, REQ IDs, EARS acceptance criteria, kind of change, lifecycle `status:`            |
| `plan.md`         | `/vinci:plan`        | Problem statement, before vs after, backward compatibility, WBS goals with Definition of Done and State |
| `architecture.md` | `/vinci:architect`   | What changed in `docs/` for this version and guidance per goal                                          |
| `test-report.md`  | `vinci:run-tests`    | Latest test results of the version's Test scope, and the log of every run                               |

These files record **changes** per version and are not rewritten afterwards.
The current behaviour of the product is described by the feature tests in
`docs/test-cases/feature-tests/`.

Run `/vinci:status` to see every version in flight.
