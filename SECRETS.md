# Secrets Management with Mozilla SOPS & `age`

This project stores local development secrets in [`secrets.dev.enc.yaml`](./secrets.dev.enc.yaml), encrypted with [Mozilla SOPS](https://github.com/getsops/sops) and [`age`](https://github.com/FiloSottile/age).

## How It Works (30-Second Mental Model)

- **Public key (`age1...`)**: Safe to commit in [`.sops.yaml`](./.sops.yaml). Think of it as the padlock — SOPS uses it to encrypt values for your machine.
- **Private key (`AGE-SECRET-KEY-1...`)**: Lives **only** on your machine at `~/.config/sops/age/keys.txt` (never in git). SOPS uses it to decrypt values in memory when you run `pnpm run dev` or edit secrets.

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
winget install Mozilla.sops
winget install FiloSottile.age
# Or via Scoop: scoop install sops age
```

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

*(Never share or commit the `AGE-SECRET-KEY-1...` line inside `keys.txt`.)*

On macOS/Linux/Windows, `pnpm run dev` automatically looks in `~/.config/sops/age/keys.txt` (plus the platform default `sops/age/keys.txt` path). You can also point to a custom location via `SOPS_AGE_KEY_FILE`:

```bash
export SOPS_AGE_KEY_FILE="$HOME/.config/sops/age/keys.txt"
```

---

## 3. Sharing Access with a Teammate

1. Have your teammate generate a keypair and send you their **`age1...` public key**.
2. Add it under `keys:` and `creation_rules:` in [`.sops.yaml`](./.sops.yaml).
3. Re-encrypt existing files with the updated key list (done by someone who can already decrypt):

```bash
sops updatekeys secrets.dev.enc.yaml
```

---

## 4. Day-to-Day Commands

| Command | What it does |
| --- | --- |
| `pnpm run dev` | Decrypts `secrets.dev.enc.yaml` into memory (zero disk files) and starts Astro + Cloudflare `workerd`. |
| `pnpm run dev:plain` | Starts `astro dev` without SOPS (useful for editing static pages like `/` when no key is configured). |
| `pnpm run secrets:edit` | Opens `secrets.dev.enc.yaml` decrypted in your `$EDITOR` and re-encrypts automatically on save. |
| `pnpm run preview` | Runs `astro preview` against `dist/` with decrypted dev secrets injected into `workerd`. |
| `pnpm run db:push` | Runs `drizzle-kit push` with `DATABASE_URL` decrypted in memory. |
| `pnpm run secrets:verify` | Verifies `.sops.yaml` and checks that `secrets*.enc.yaml` files contain no plaintext values. |
| `pnpm run secrets:decrypt` | Prints `.env`-formatted secrets to stdout if an external tool needs them. |

---

## 5. Important Rules & Gotchas

- **Do not pass secrets into `pnpm run build`**: Server secrets are read at runtime via `astro:env/server` (`getSecret`) and `cloudflare:workers`, so `pnpm run build` produces a secret-free bundle in `dist/`.
- **Avoid stale `.dev.vars` or `.env` files**: Wrangler gives `.dev.vars` priority over `process.env`. If a `.dev.vars` file exists in the repo root, remove it so SOPS values are not shadowed.
- **Verify before committing**: Run `pnpm run secrets:verify` to ensure `secrets.dev.enc.yaml` is encrypted (`ENC[...]`) and no plaintext `.env` or `keys.txt` is tracked.
