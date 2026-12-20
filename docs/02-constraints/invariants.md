---
title: Invariants
updated: 2026-12-20
---

# Invariants

Rules that must **never** be broken, cited by number ("violates INV-002"). If code conflicts
with one, the code is wrong. A rule changes only through an ADR.

- **INV-001: Keep the layer boundaries.** Imports go `pages/components/layouts` →
  `features` → `pkg`. UI and routes never import a repo, `pkg/db` or `drizzle-orm`; SQL lives
  only in `*.repo.ts`; `data/` imports only `data/`. Enforced by `eslint.config.js`; never
  disable the rule to get an import through.
- **INV-002: Every admin route and admin view is guarded by `requireAdmin`.** Anything under
  `/api/admin/`, and every component that loads admin data, calls it before reading or writing.
  It bypasses the session cookie cache, so a ban or role change applies at once.
  `Astro.locals` alone is not enough: it may come from the cache.
- **INV-003: No open sign-up.** A new account needs an active, unexpired invitation for its
  email, or an email listed in `ADMIN_EMAILS`. This holds for passwords and Google alike.
  Enforced by the `user.create.before` hook in `src/features/auth/auth.service.ts`.
- **INV-004: Only approved, unbanned accounts get a session.** A pending, rejected or banned
  account is refused, including right after accepting an invitation that requires approval. A
  bootstrap admin (`ADMIN_EMAILS`) counts as approved. Enforced by the
  `session.create.before` hook in the same file.
- **INV-005: No plaintext secret in git or in the build.** Secrets live only in
  `secrets.*.enc.yaml`, encrypted with SOPS, and are read at runtime. Never pass one to
  `pnpm build`, print one, or write a decrypted file into the repo.
  `pnpm secrets:verify` checks the encrypted files.
- **INV-006: Escape every dynamic value in hand-built HTML.** A string that becomes an HTML
  response passes its values through `escapeHtml` (`src/pkg/http/html.ts`). Prefer an
  `.astro` component, which escapes by itself, and do not use `set:html` with user data.
