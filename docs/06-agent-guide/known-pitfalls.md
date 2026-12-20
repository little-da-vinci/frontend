---
title: Known pitfalls
updated: 2026-12-20
---

# Known pitfalls

Add an entry whenever something surprises you, and remove it once it is fixed.

- **The database is not connected.** `d1_databases` is commented out in `wrangler.jsonc`, so
  there is no `DB` binding. Signing in, invitations and `/admin/users` cannot work, on the
  preview deployment either. A change there cannot be accepted on a preview until D1 is set up.
- **The public forms send nothing.** `src/features/site/forms.ts` validates the registration and
  partner forms, then only shows the success message. No request is made and no lead is stored.
- **CI does not run the unit tests**, and `secrets-check.yml` is disabled although
  `docs/secrets/SECRETS.md` says it runs on every pull request. Run `node --test` and
  `pnpm secrets:verify` yourself.
- **The production deploy skips secrets.** The SOPS steps in `deploy.yml` are commented out; it
  runs a plain `wrangler deploy`.
- **`pnpm dev` needs `sops` and a private age key.** For pages that need no secret use
  `pnpm dev:plain`.
- **`Astro.locals` can be up to 5 minutes old.** The middleware trusts the session cookie cache.
  Use it for display, and `requireAdmin` for admin decisions (INV-002).
- **CASL grants nothing yet.** The rules in `src/features/auth/ability.ts` are commented out, so
  `ability.can(...)` is always false, for an admin too.
- **Files are limited to 200 code lines** by ESLint (`src/data/` is exempt). Split the module
  instead of disabling the rule.
- **ESLint layer globs must stay disjoint.** Overlapping layers in `eslint.config.js` replace each
  other's bans silently.
