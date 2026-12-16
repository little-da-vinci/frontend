import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(import.meta.dirname, '../../..');
const ENC_FILE_PATTERN = /^secrets.*\.enc\.ya?ml$/i;

function isSafeEncryptedScalar(value) {
  const trimmed = value.trim();
  return trimmed.startsWith('ENC[') || trimmed === '""' || trimmed === "''";
}

function getLineIndent(line) {
  const match = line.match(/^(\s*)/);
  return match ? match[1].length : 0;
}

/**
 * Verify that a SOPS-encrypted YAML file contains valid `sops:` metadata and no
 * non-empty unencrypted scalar values. Optionally checks `sops filestatus`.
 */
export function assertEncryptedFile(filePath, { useSopsCli = true } = {}) {
  const fileName = path.basename(filePath);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing encrypted secrets file: ${fileName}`);
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const sopsHeaderMatch = content.match(/^sops:\s*$/m);
  if (!sopsHeaderMatch || sopsHeaderMatch.index === undefined) {
    throw new Error(`${fileName} is missing a top-level "sops:" metadata block (plaintext file?).`);
  }

  const metadataBlock = content.slice(sopsHeaderMatch.index);
  if (!/^\s+mac:\s*ENC\[/m.test(metadataBlock) || !/^\s+age:\s*$/m.test(metadataBlock)) {
    throw new Error(`${fileName} has incomplete SOPS metadata (expected age recipients and mac).`);
  }

  const bodyLines = content.slice(0, sopsHeaderMatch.index).split(/\r?\n/);
  let keyCount = 0;

  for (let i = 0; i < bodyLines.length; i += 1) {
    const line = bodyLines[i];
    if (/^\s*(?:#.*)?$/.test(line) || line === '---' || line === '...') {
      continue;
    }

    const kvMatch = line.match(/^(\s*)([^#\s][^:]*):\s*(.*)$/);
    if (!kvMatch) {
      continue;
    }

    const [, indentStr, key, rawValue] = kvMatch;
    keyCount += 1;

    // Allow nested YAML mapping keys (empty after `:` only when followed by a deeper-indented line)
    if (rawValue.trim() === '') {
      const nextContentLine = bodyLines
        .slice(i + 1)
        .find((candidate) => !/^\s*(?:#.*)?$/.test(candidate));
      if (nextContentLine && getLineIndent(nextContentLine) > indentStr.length) {
        continue;
      }
      throw new Error(`${fileName} contains unencrypted empty/null value for "${key}".`);
    }

    if (!isSafeEncryptedScalar(rawValue)) {
      throw new Error(
        `${fileName} appears to contain unencrypted value for "${key}". Encrypt with \`sops -e -i ${fileName}\`.`,
      );
    }
  }

  if (keyCount === 0) {
    throw new Error(`${fileName} contains no secret keys before the "sops:" block.`);
  }

  if (useSopsCli) {
    try {
      const out = execFileSync('sops', ['filestatus', filePath], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      const status = JSON.parse(out);
      if (status?.encrypted !== true) {
        throw new Error(`${fileName} failed \`sops filestatus\` check (encrypted !== true).`);
      }
    } catch (err) {
      if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
        return;
      }
      throw err;
    }
  }
}

function checkSopsConfig(rootDir) {
  const configPath = path.join(rootDir, '.sops.yaml');
  if (!fs.existsSync(configPath)) {
    throw new Error('Missing .sops.yaml in repository root.');
  }
  const raw = fs.readFileSync(configPath, 'utf8');
  if (raw.includes('age1placeholder')) {
    throw new Error('.sops.yaml still contains a placeholder age public key.');
  }
}

function findEncryptedFiles(rootDir) {
  return fs
    .readdirSync(rootDir)
    .filter((name) => ENC_FILE_PATTERN.test(name))
    .sort()
    .map((name) => path.join(rootDir, name));
}

function runCli() {
  checkSopsConfig(ROOT_DIR);
  const files = findEncryptedFiles(ROOT_DIR);
  if (files.length === 0) {
    throw new Error('No secrets*.enc.yaml files found in repository root.');
  }

  for (const filePath of files) {
    assertEncryptedFile(filePath, { useSopsCli: true });
    console.log(`OK: ${path.basename(filePath)} is properly encrypted with SOPS.`);
  }
}

const isDirectEntry =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectEntry) {
  try {
    runCli();
  } catch (err) {
    console.error(`SOPS check failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
