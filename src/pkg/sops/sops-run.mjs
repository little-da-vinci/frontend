import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertEncryptedFile } from './sops-check.mjs';

const ROOT_DIR = path.resolve(import.meta.dirname, '../../..');

function printUsage() {
  console.error('Usage: node src/pkg/sops/sops-run.mjs <dev|prod> [--cloudflare] -- <command> [args...]');
}

function parseArgs(argv) {
  const sepIndex = argv.indexOf('--');
  if (sepIndex === -1) {
    return null;
  }

  const head = argv.slice(0, sepIndex);
  const tail = argv.slice(sepIndex + 1);
  if (head.length === 0 || tail.length === 0) {
    return null;
  }

  const envName = head[0];
  if (!/^[a-zA-Z0-9_-]+$/.test(envName)) {
    throw new Error(`Invalid SOPS environment name: "${envName}"`);
  }

  let cloudflare = false;
  for (const flag of head.slice(1)) {
    if (flag === '--cloudflare') {
      cloudflare = true;
    } else {
      throw new Error(`Unknown flag "${flag}"`);
    }
  }

  return {
    envName,
    cloudflare,
    command: tail[0],
    commandArgs: tail.slice(1),
  };
}

export function resolveSecretFile(envName) {
  for (const ext of ['yaml', 'yml']) {
    const candidate = path.join(ROOT_DIR, `secrets.${envName}.enc.${ext}`);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    `Missing secrets.${envName}.enc.yaml in ${ROOT_DIR}. See docs/secrets/SECRETS.md for setup instructions.`,
  );
}

function resolveAgeKeyFile() {
  const home = os.homedir();
  const candidates = [path.join(home, '.config', 'sops', 'age', 'keys.txt')];

  if (process.platform === 'darwin') {
    candidates.push(path.join(home, 'Library', 'Application Support', 'sops', 'age', 'keys.txt'));
  }
  if (process.platform === 'win32' && process.env.APPDATA) {
    candidates.push(path.join(process.env.APPDATA, 'sops', 'age', 'keys.txt'));
  }

  return candidates.find((candidate) => fs.existsSync(candidate));
}

function buildSopsEnv() {
  const env = { ...process.env };
  if (env.SOPS_AGE_KEY || env.SOPS_AGE_KEY_FILE) {
    return env;
  }

  const keyFile = resolveAgeKeyFile();
  if (!keyFile) {
    throw new Error(
      [
        'No age private key found.',
        'For local dev, create one at ~/.config/sops/age/keys.txt (or set SOPS_AGE_KEY_FILE).',
        'For CI, configure SOPS_AGE_KEY in GitHub Actions Secrets.',
        'See docs/secrets/SECRETS.md for setup, or run `pnpm run dev:plain` for static pages without secrets.',
      ].join(' '),
    );
  }

  env.SOPS_AGE_KEY_FILE = keyFile;
  return env;
}

export function decryptSecretsInMemory(secretFile) {
  assertEncryptedFile(secretFile, { useSopsCli: false });
  const sopsEnv = buildSopsEnv();

  let rawJson;
  try {
    rawJson = execFileSync('sops', ['-d', '--output-type', 'json', secretFile], {
      env: sopsEnv,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      throw new Error('`sops` binary not found on PATH. Install sops + age (see docs/secrets/SECRETS.md).', {
        cause: err,
      });
    }
    const stderr = err && typeof err === 'object' && 'stderr' in err ? String(err.stderr).trim() : '';
    throw new Error(stderr || (err instanceof Error ? err.message : String(err)), { cause: err });
  }

  const parsed = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Unexpected JSON structure returned by SOPS for ${path.basename(secretFile)}.`);
  }

  return parsed;
}

function warnIfDevVarsPresent() {
  const cfEnv = process.env.CLOUDFLARE_ENV;
  const candidates = ['.dev.vars', ...(cfEnv ? [`.dev.vars.${cfEnv}`] : [])];
  for (const name of candidates) {
    if (fs.existsSync(path.join(ROOT_DIR, name))) {
      console.warn(
        `[sops-run] Warning: ${name} exists and takes precedence over SOPS env vars in Wrangler/workerd.`,
      );
    }
  }
}

export function resolveBin(command) {
  const binName = process.platform === 'win32' ? `${command}.cmd` : command;
  const localBin = path.join(ROOT_DIR, 'node_modules', '.bin', binName);
  return fs.existsSync(localBin) ? localBin : command;
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`[sops-run] ${err instanceof Error ? err.message : String(err)}`);
    printUsage();
    process.exit(1);
  }

  if (!options) {
    printUsage();
    process.exit(1);
  }

  let decrypted;
  try {
    const secretFile = resolveSecretFile(options.envName);
    decrypted = decryptSecretsInMemory(secretFile);
  } catch (err) {
    console.error(`[sops-run] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  const childEnv = { ...process.env };
  for (const [key, value] of Object.entries(decrypted)) {
    if (typeof value === 'string' && value.length > 0) {
      childEnv[key] = value;
    }
  }

  if (options.cloudflare) {
    childEnv.CLOUDFLARE_INCLUDE_PROCESS_ENV = 'true';
    warnIfDevVarsPresent();
  }

  const resolvedCommand = resolveBin(options.command);
  const child = spawn(resolvedCommand, options.commandArgs, {
    cwd: ROOT_DIR,
    env: childEnv,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  const forwardSignal = (signal) => {
    if (!child.killed) {
      child.kill(signal);
    }
  };
  process.on('SIGINT', () => forwardSignal('SIGINT'));
  process.on('SIGTERM', () => forwardSignal('SIGTERM'));

  child.on('error', (err) => {
    console.error(`[sops-run] Failed to launch "${options.command}": ${err.message}`);
    process.exit(1);
  });

  child.on('exit', (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 1);
  });
}

const isDirectEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectEntry) {
  main();
}
