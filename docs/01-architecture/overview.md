---
title: Architecture overview
updated: 2026-12-20
covers:
  - 'src/**'
  - 'astro.config.mjs'
  - 'wrangler.jsonc'
status: current
---

# Architecture overview

Website of Little Da Vinci Tech Academy (Vietnamese UI): public marketing pages, plus a
staff portal for signing in, invitations and user management. One Astro app, deployed as
one Cloudflare Worker.

## Stack

Astro 7 (`output: 'server'`, Cloudflare adapter), TypeScript, Tailwind CSS 4, Alpine.js for
local UI state, htmx for server-rendered partials, Better Auth, CASL, Drizzle ORM on
Cloudflare D1, SOPS + age for secrets.

## Layers

Imports go downwards only; ESLint enforces it (INV-001).

| Layer                             | Role                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------- |
| `src/pages/`                      | Routes: pages, `partials/` (htmx fragments), `api/` (JSON or htmx)                       |
| `src/layouts/`, `src/components/` | UI                                                                                       |
| `src/features/`                   | Domain code: `auth`, `invites`, `users`, `home` (flight animation), `site` (menu, forms) |
| `src/pkg/`                        | Generic infrastructure: `db`, `env`, `http`, `sops`                                      |
| `src/data/`                       | Page content only, imports nothing but other `data/` modules                             |

Inside a feature, `*.service.ts` holds the rules and `*.repo.ts` holds the SQL.
Services return `ok(...)` or `fail(status, message, code?)` (`src/pkg/http/result.ts`)
and routes turn that into JSON or HTML.

## Rendering

- **Prerendered** (`prerender = true`): the homepage and every marketing page. Content comes
  from `src/data/`.
- **On demand** (`prerender = false`): `/login`, `/admin/users`, `/partials/*`, `/api/*`.
- Partials return a fragment to htmx (`HX-Request: true`); most return a full page on a
  direct visit.

## Request flow (staff portal)

1. `src/middleware.ts` resolves the session into `Astro.locals`. It skips prerendered pages
   and `/api/auth/*`, and does no database work without a session cookie.
2. Admin routes and the admin panel call `requireAdmin`, which reads the session again
   without the cookie cache (INV-002).
3. The service applies the rules and calls its repo, or Better Auth for role, ban and
   account operations.
4. The route answers an htmx request with HTML (with an out-of-band toast) and any other
   request with JSON.

Accounts are created only from an invitation or for a bootstrap admin
(`src/features/auth/auth.service.ts`, INV-003, INV-004). CASL abilities exist, but their
per-role rules are still commented out in `src/features/auth/ability.ts`: today the
authorisation check is the `admin` role.

## Data

Schema in `src/pkg/db/schema.ts`, migrations in `drizzle/`: `user`, `session`, `account`,
`verification` (Better Auth) and `staff_invitation`.

## Diagrams (C4 model)

### Level 1: System context

```mermaid
flowchart LR
  visitor([Parent or partner]) --> site[Little Da Vinci website]
  staff([Staff or admin]) --> site
  site --> google[Google OAuth]
```

### Level 2: Containers

```mermaid
flowchart LR
  user([Browser]) -->|static pages and assets| assets[Workers static assets]
  user -->|login, admin, partials, api| worker[Cloudflare Worker: Astro server]
  worker --> auth[Better Auth, in process]
  worker --> db[(Cloudflare D1, binding DB)]
  auth --> db
  auth --> google[Google OAuth]
```

The `DB` binding is commented out in `wrangler.jsonc` for now: see
[known pitfalls](../06-agent-guide/known-pitfalls.md).
