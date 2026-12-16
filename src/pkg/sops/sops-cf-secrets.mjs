import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decryptSecretsInMemory, resolveBin, resolveSecretFile } from './sops-run.mjs';

const ROOT_DIR = path.resolve(import.meta.dirname, '../../..');
const PLACEHOLDER_PATTERN = /replace[_-]?me|placeholder|change-this-|your-32-character/i;
const LOCALHOST_PATTERN = /(?:localhost|127\.0\.0\.1|0\.0\.0\.0)/i;

function printUsage() {
  console.error(
    'Usage: node src/pkg/sops/sops-cf-secrets.mjs <deploy|push> [envName=prod] [--dry-run] [-- ...extraWranglerArgs]',
  );
}

function parseArgs(argv) {
  const sepIndex = argv.indexOf('--');
  const head = sepIndex === -1 ? argv : argv.slice(0, sepIndex);
  const extraArgs = sepIndex === -1 ? [] : argv.slice(sepIndex + 1);

  if (head.length === 0) {
    return null;
  }

  const mode = head[0];
  if (mode !== 'deploy' && mode !== 'push') {
    throw new Error(`Invalid mode "${mode}". Expected "deploy" or "push".`);
  }

  let envName = 'prod';
  let envSet = false;
  let dryRun = false;

  for (const arg of head.slice(1)) {
    if (arg === '--dry-run') {
      dryRun = true;
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`Unknown flag "${arg}"`);
    }
    if (envSet) {
      throw new Error(`Unexpected positional argument "${arg}"`);
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(arg)) {
      throw new Error(`Invalid SOPS environment name: "${arg}"`);
    }
    envName = arg;
    envSet = true;
  }

  return { mode, envName, dryRun, extraArgs };
}

/**
 * Validate decrypted secrets for Cloudflare Workers and omit empty/null optional keys.
 */
export function validateAndFilterSecrets(decrypted, envName = 'prod') {
  if (!decrypted || typeof decrypted !== 'object' || Array.isArray(decrypted)) {
    throw new Error('Decrypted SOPS payload must be a key/value object.');
  }

  const filtered = {};
  for (const key of Object.keys(decrypted).sort()) {
    const raw = decrypted[key];
    if (raw === null || raw === undefined) {
      continue;
    }
    if (typeof raw !== 'string') {
      throw new Error(`Secret "${key}" must be a string (got ${typeof raw}).`);
    }
    if (raw.trim().length === 0) {
      continue;
    }
    if (PLACEHOLDER_PATTERN.test(raw)) {
      throw new Error(
        `Secret "${key}" still contains a placeholder value. Edit secrets.${envName}.enc.yaml before deploying.`,
      );
    }
    filtered[key] = raw;
  }

  if (!filtered.DATABASE_URL) {
    throw new Error(`DATABASE_URL is required in secrets.${envName}.enc.yaml.`);
  }
  if (!filtered.BETTER_AUTH_SECRET) {
    throw new Error(`BETTER_AUTH_SECRET is required in secrets.${envName}.enc.yaml.`);
  }
  if (filtered.BETTER_AUTH_SECRET.length < 32) {
    throw new Error('BETTER_AUTH_SECRET must be at least 32 characters long.');
  }
  if (envName === 'prod' && LOCALHOST_PATTERN.test(filtered.DATABASE_URL)) {
    throw new Error(
      'DATABASE_URL in secrets.prod.enc.yaml cannot point to localhost/127.0.0.1/0.0.0.0.',
    );
  }

  return filtered;
}

function runWrangler(args, { input } = {}) {
  const wranglerBin = resolveBin('wrangler');
  const result = spawnSync(wranglerBin, args, {
    cwd: ROOT_DIR,
    input,
    stdio: [input !== undefined ? 'pipe' : 'inherit', 'inherit', 'inherit'],
    shell: process.platform === 'win32',
  });

  if (result.error) {
    throw new Error(`Failed to invoke wrangler: ${result.error.message}`);
  }
  if (result.signal) {
    return 1;
  }
  return result.status ?? 1;
}

function pushSecretsViaStdin(filtered, extraArgs) {
  return runWrangler(['secret', 'bulk', ...extraArgs], {
    input: JSON.stringify(filtered),
  });
}

function deployWithSecretsFile(filtered, extraArgs) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sops-cf-'));
  fs.chmodSync(tmpDir, 0o700);
  const tmpFile = path.join(tmpDir, 'secrets.json');

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) {
      return;
    }
    cleaned = true;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  };

  const onSignal = (signal) => {
    cleanup();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  };

  process.once('SIGINT', onSignal);
  process.once('SIGTERM', onSignal);

  try {
    fs.writeFileSync(tmpFile, JSON.stringify(filtered), { mode: 0o600, encoding: 'utf8' });
    return runWrangler(['deploy', '--secrets-file', tmpFile, ...extraArgs]);
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    cleanup();
  }
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`[sops-cf] ${err instanceof Error ? err.message : String(err)}`);
    printUsage();
    process.exit(1);
  }

  if (!options) {
    printUsage();
    process.exit(1);
  }

  let secretFile;
  let filtered;
  try {
    secretFile = resolveSecretFile(options.envName);
    const decrypted = decryptSecretsInMemory(secretFile);
    filtered = validateAndFilterSecrets(decrypted, options.envName);
  } catch (err) {
    console.error(`[sops-cf] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  const keyNames = Object.keys(filtered);
  const actionLabel = options.dryRun ? `dry-run (${options.mode})` : options.mode;
  console.log(
    `[sops-cf] Ready to ${actionLabel} ${keyNames.length} secret(s) from ${path.basename(secretFile)}: ${keyNames.join(', ')}`,
  );

  if (options.dryRun) {
    process.exit(0);
  }

  try {
    const exitCode =
      options.mode === 'push'
        ? pushSecretsViaStdin(filtered, options.extraArgs)
        : deployWithSecretsFile(filtered, options.extraArgs);
    process.exit(exitCode);
  } catch (err) {
    console.error(`[sops-cf] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

const isDirectEntry =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectEntry) {
  main();
}
