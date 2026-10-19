# Secrets Management with Mozilla SOPS & age

This project uses [Mozilla SOPS](https://github.com/getsops/sops) with [`age`](https://github.com/FiloSottile/age) encryption to store and manage secrets securely in git via `secrets.enc.yaml`.

---

## 1. Prerequisites (Install SOPS and age)

### Windows
```powershell
winget install Mozilla.sops
winget install FiloSottile.age
```
*(Or via Scoop: `scoop install sops age`)*

### macOS
```bash
brew install sops age
```

### Linux
```bash
# Ubuntu / Debian
sudo apt install sops age
```

---

## 2. Generate an age Key (One-Time Setup)

Generate a new private key on your machine:

```bash
# Create sops config directory
mkdir -p ~/.config/sops/age

# Generate the key
age-keygen -o ~/.config/sops/age/keys.txt
```

Set the environment variable so SOPS knows where to find your key:

### Windows (PowerShell)
```powershell
[System.Environment]::SetEnvironmentVariable('SOPS_AGE_KEY_FILE', "$HOME\.config\sops\age\keys.txt", 'User')
$env:SOPS_AGE_KEY_FILE = "$HOME\.config\sops\age\keys.txt"
```

### macOS / Linux
Add to your `~/.bashrc` or `~/.zshrc`:
```bash
export SOPS_AGE_KEY_FILE="$HOME/.config/sops/age/keys.txt"
```

---

## 3. Configure `.sops.yaml` with Your Public Key

Open `~/.config/sops/age/keys.txt` to find your public key (starts with `public key: age1...`).

Update [.sops.yaml](file:///d:/little-da-vinci/fe/.sops.yaml):

```yaml
creation_rules:
  - path_regex: .*\.enc\.ya?ml$
    age: "age1yourpublickey..."
```

---

## 4. Encrypting & Editing Secrets

### Encrypt for the first time:
```bash
sops -e -i secrets.enc.yaml
```

### Edit secrets in-place anytime:
```bash
pnpm secrets:edit
# or directly:
sops secrets.enc.yaml
```
SOPS decrypts the file in your default editor and automatically re-encrypts it when saved and closed.

---

## 5. Running with SOPS Secrets (Zero-File In-Memory Decryption)

### Option A: Run directly in memory (Recommended ⭐)
No plaintext `.env` file is ever written to disk. SOPS decrypts directly into the process environment in-memory:

```bash
# Start dev server with decrypted environment variables
pnpm dev:sops

# Or run build with decrypted environment variables
pnpm build:sops
```

*(Under the hood, this runs `sops exec-env secrets.enc.yaml "astro dev"`).*

---

### Option B: Export to `.env` file on-demand
If your IDE or tooling requires an explicit `.env` file:

```bash
pnpm secrets:decrypt > .env
```
*(Runs `sops -d --output-type dotenv secrets.enc.yaml` natively).*

---

## 6. Initializing Better Auth Database Tables

Once your self-hosted PostgreSQL database connection string is configured in `DATABASE_URL`:

```bash
# Push schema tables (user, session, account, verification) to Postgres
pnpm db:push
```
