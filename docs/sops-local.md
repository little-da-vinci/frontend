# Local SOPS Guide (Simple Version)

This guide covers daily local development with SOPS. For CI/CD, key rotation, and full setup, see [SECRETS.md](./secrets/SECRETS.md).

## How SOPS works in 3 parts

- **[`.sops.yaml`](../.sops.yaml)**: Lists who can lock and unlock files (public keys only, safe in git).
- **[`secrets.dev.enc.yaml`](../secrets.dev.enc.yaml)**: Holds your locked local secrets (safe in git).
- **`~/.config/sops/age/keys.txt`**: Holds your private key (stays only on your machine, never in git).

---

## Daily local commands

### 1. Start the app

```bash
pnpm run dev
```

This unlocks `secrets.dev.enc.yaml` in memory and starts Astro. It writes zero `.env` files to disk.

### 2. Edit a secret

```bash
pnpm run secrets:edit
```

This opens `secrets.dev.enc.yaml` in your text editor as plain text. Change a value, save, and close the editor. SOPS locks the file again automatically. Then commit `secrets.dev.enc.yaml` to git like any normal file.

_(To choose which editor opens, set `EDITOR=nano` or `EDITOR=code --wait` first.)_

### 3. Apply database migrations (Cloudflare D1)

```bash
pnpm run db:migrate:local
```

This applies the Drizzle SQL migrations in `drizzle/` to your local Wrangler D1 database (no credentials needed).

### Bonus: Work without secrets

```bash
pnpm run dev:plain
```

Use this if you only edit static pages and do not need auth or the database.

---

## Two rules to avoid bugs

- **Delete any old `.env` or `.dev.vars` file** in the project root. Wrangler reads `.dev.vars` first and ignores SOPS values if that file exists.
- **Check before you commit** (optional): run `pnpm run secrets:verify`. It stops you if a file has plain text instead of locked `ENC[...]` values.

---

## Setting up on another laptop

1. Install `sops` and `age`:
   - macOS: `brew install sops age`
   - Windows: `winget install Mozilla.sops FiloSottile.age`
   - Linux: install `age` from apt (`sudo apt install -y age`) and `sops` from [getsops/sops releases](https://github.com/getsops/sops/releases) (see [SECRETS.md](./secrets/SECRETS.md)).
2. Create a key on the new laptop:
   ```bash
   mkdir -p ~/.config/sops/age && chmod 700 ~/.config/sops/age
   age-keygen -o ~/.config/sops/age/keys.txt && chmod 600 ~/.config/sops/age/keys.txt
   ```
3. Copy your public key (`age-keygen -y ~/.config/sops/age/keys.txt`) into [`.sops.yaml`](../.sops.yaml).
4. From a machine that already has access, run:
   ```bash
   pnpm run secrets:updatekeys
   ```
5. Commit and push `.sops.yaml` and `secrets.dev.enc.yaml`. The new laptop can now unlock the secrets too.
