# Secrets Management with Mozilla SOPS & `age`

> **Want just the simple local dev workflow?** See [docs/sops-local.md](../sops-local.md).

This project stores encrypted secrets directly in git using [Mozilla SOPS](https://github.com/getsops/sops) and [`age`](https://github.com/FiloSottile/age), split across two environments:

- [`secrets.dev.enc.yaml`](../../secrets.dev.enc.yaml) — local development secrets (encrypted for developer `age` keys only).
- [`secrets.prod.enc.yaml`](../../secrets.prod.enc.yaml) — production secrets for Cloudflare Workers (encrypted for developer/admin keys + the dedicated CI key `&ci_prod`).

## How It Works (30-Second Mental Model)

- **Public key (`age1...`)**: Safe to commit in [`.sops.yaml`](../../.sops.yaml). Think of it as the padlock — SOPS uses it to encrypt values.
- **Private key (`AGE-SECRET-KEY-1...`)**: Never committed to git.
  - Your personal key lives at `~/.config/sops/age/keys.txt`.
  - The CI key lives only in the GitHub Actions Secret `SOPS_AGE_KEY` and can decrypt **only** `secrets.prod.enc.yaml` (not `secrets.dev.enc.yaml`).

---

## 1. Prerequisites (Install `sops` and `age`)

### Linux (Ubuntu / Debian)

`age` is in apt; install `sops` from the [getsops/sops releases](https://github.com/getsops/sops/releases):

```bash
sudo apt update && sudo apt install -y age

SOPS_VERSION=3.10.2
curl -fsSL -o /tmp/sops "https://github.com/getsops/sops/releases/download/v${SOPS_VERSION}/sops-v${SOPS_VERSION}.linux.amd64"
sudo install -m 0755 /tmp/sops /usr/local/bin/sops
rm -f /tmp/sops
```

### macOS

```bash
brew install sops age
```

### Windows

```powershell
winget install --id SecretsOPerationS.SOPS -e
winget install FiloSottile.age
# Or via Scoop: scoop install sops age
```

Restart PowerShell or Git Bash after installing so the updated `PATH` takes effect.

---

## 2. Generate Your Personal `age` Key (One-Time Setup)

Skip this if you already have a keypair at `~/.config/sops/age/keys.txt`.

```bash
mkdir -p ~/.config/sops/age
chmod 700 ~/.config/sops/age
age-keygen -o ~/.config/sops/age/keys.txt
chmod 600 ~/.config/sops/age/keys.txt
```

Print your **public** key (starts with `age1...`):

```bash
age-keygen -y ~/.config/sops/age/keys.txt
```

_(Never share or commit the `AGE-SECRET-KEY-1...` line inside `keys.txt`.)_

On macOS/Linux/Windows, SOPS wrapper scripts automatically check `~/.config/sops/age/keys.txt` (plus the platform default `sops/age/keys.txt` path). You can also set `SOPS_AGE_KEY_FILE`:

```bash
export SOPS_AGE_KEY_FILE="$HOME/.config/sops/age/keys.txt"
```

---

## 3. First-Time Production Deploy Checklist

`SOPS_AGE_KEY` is already configured in GitHub Actions Secrets for the `&ci_prod` recipient in [`.sops.yaml`](../../.sops.yaml). Before your first production deploy on `main`:

1. **Add Cloudflare credentials in GitHub Actions Secrets** (**Repo Settings → Secrets and variables → Actions**):
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
2. **Set real production secrets in `secrets.prod.enc.yaml`**:
   ```bash
   # Generate a 32-byte secret first:
   openssl rand -base64 32

   # Edit and save (re-encrypts automatically):
   pnpm run secrets:edit:prod
   ```
   Replace the `REPLACE_ME_*` placeholder for `BETTER_AUTH_SECRET` (and optionally add `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAILS`). The database uses the Cloudflare D1 `DB` binding configured in `wrangler.jsonc`.
3. **Dry-run validate locally** (checks all production guardrails without calling Wrangler or printing values):
   ```bash
   node src/pkg/sops/sops-cf-secrets.mjs deploy prod --dry-run
   ```
4. **Commit & push `secrets.prod.enc.yaml` to `main`**:
   [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) verifies encryption, runs a secret-free `pnpm build`, and atomically deploys code + secrets via `wrangler deploy --secrets-file` using a `0600` temp file removed immediately in `finally`.

---

## 4. Day-to-Day Commands

| Command                       | What it does                                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `pnpm run dev`                | Decrypts `secrets.dev.enc.yaml` into memory (zero disk files) and starts Astro + Cloudflare `workerd`.     |
| `pnpm run dev:plain`          | Starts `astro dev` without SOPS (useful for editing static pages like `/` when no key is configured).      |
| `pnpm run secrets:edit`       | Opens `secrets.dev.enc.yaml` in `$EDITOR` and re-encrypts on save.                                         |
| `pnpm run secrets:edit:prod`  | Opens `secrets.prod.enc.yaml` in `$EDITOR` and re-encrypts on save.                                        |
| `pnpm run secrets:updatekeys` | Re-encrypts `secrets.dev.enc.yaml` and `secrets.prod.enc.yaml` after adding/removing keys in `.sops.yaml`. |
| `pnpm run secrets:verify`     | Verifies `.sops.yaml` and checks that all `secrets*.enc.yaml` files contain no plaintext values.           |
| `pnpm run secrets:push:prod`  | Pushes `secrets.prod.enc.yaml` to Cloudflare Workers via `wrangler secret bulk` over stdin.                |
| `pnpm run deploy:prod`        | Builds/deploys code + `secrets.prod.enc.yaml` atomically via `wrangler deploy --secrets-file`.             |
| `pnpm run preview`            | Runs `astro preview` against `dist/` with decrypted dev secrets injected into `workerd`.                   |
| `pnpm run db:generate`        | Generates SQLite/D1 Drizzle migrations into `drizzle/` from `src/pkg/db/schema.ts`.                        |
| `pnpm run db:migrate:local`   | Applies `drizzle/` migrations to the local Wrangler D1 database (`DB`).                                    |
| `pnpm run db:migrate:prod`    | Applies `drizzle/` migrations to the remote production D1 database (`DB`).                                 |
| `pnpm run secrets:decrypt`    | Prints `.env`-formatted dev secrets to stdout if an external tool needs them.                              |

---

## 5. Key Sharing & Rotation

### Adding or Removing a Teammate

1. Add (or remove) their `age1...` public key under `keys:` and `creation_rules:` in [`.sops.yaml`](../../.sops.yaml).
2. Re-encrypt from a machine that can currently decrypt:
   ```bash
   pnpm run secrets:updatekeys
   ```

### Rotating the CI Key (`&ci_prod`)

```bash
age-keygen -o /tmp/ci-prod-new.txt
age-keygen -y /tmp/ci-prod-new.txt   # Put this age1... public key in .sops.yaml under &ci_prod
pnpm run secrets:updatekeys
grep '^AGE-SECRET-KEY-' /tmp/ci-prod-new.txt | gh secret set SOPS_AGE_KEY
rm -f /tmp/ci-prod-new.txt
```

---

## 6. Important Rules & Gotchas

- **Do not pass secrets into `pnpm run build`**: Server secrets are read at runtime via `astro:env/server` (`getSecret`) and `cloudflare:workers`, so `pnpm run build` produces a secret-free bundle in `dist/`.
- **Production guardrails**: `src/pkg/sops/sops-cf-secrets.mjs` refuses to push/deploy `REPLACE_ME` placeholders or short `BETTER_AUTH_SECRET` values (`< 32` chars) to `prod`, skips legacy `DATABASE_URL` entries, and strips empty optional keys (`""`) so Cloudflare's API never rejects unset OAuth fields.
- **Avoid stale `.dev.vars` or `.env` files**: Wrangler gives `.dev.vars` priority over `process.env`. Remove any `.dev.vars` file in the repo root so SOPS values are not shadowed.
- **PR guardrail**: [`.github/workflows/secrets-check.yml`](../../.github/workflows/secrets-check.yml) runs `pnpm run secrets:verify` on every PR and push to block accidental plaintext commits.

---

## 7. Troubleshooting

### `winget install Mozilla.sops` fails with "No package found" (or `command not found` after install)

- SOPS moved from `Mozilla` to `getsops`, so the `winget` package ID is `SecretsOPerationS.SOPS`:
  ```powershell
  winget install --id SecretsOPerationS.SOPS -e
  ```
- If `sops` or `age-keygen` is still not found in Git Bash or PowerShell right after installation, **close and reopen the terminal** so it reloads the updated `PATH`.

### `age-keygen` outputs a very long `age1pq1...` key (~1,959 characters)

- `age` v1.4.0+ defaults to generating Post-Quantum hybrid keys (`age1pq1...`), which `sops` v3.10.x does not support (it expects standard 62-character X25519 `age1...` keys).
- Regenerate your keypair with `-pq=false`:
  ```bash
  rm -f ~/.config/sops/age/keys.txt
  age-keygen -pq=false -o ~/.config/sops/age/keys.txt
  chmod 600 ~/.config/sops/age/keys.txt
  age-keygen -y ~/.config/sops/age/keys.txt
  ```
