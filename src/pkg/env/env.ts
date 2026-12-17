import { getSecret } from 'astro:env/server';
import { env as cfEnv } from 'cloudflare:workers';

/** Resolve an environment variable across Cloudflare Workers bindings, Astro Secrets, and Node.js. */
export function resolveEnvVar(key: string, runtimeEnv?: Record<string, unknown>): string | undefined {
  const candidate =
    runtimeEnv?.[key] ??
    (cfEnv as unknown as Record<string, unknown> | undefined)?.[key] ??
    getSecret(key) ??
    process.env[key];

  return typeof candidate === 'string' && candidate.trim().length > 0 ? candidate : undefined;
}

/** Resolve the Cloudflare D1 database binding from runtime env or `cloudflare:workers`. */
export function resolveD1Binding(
  runtimeEnv?: Record<string, unknown>,
  bindingName = 'DB',
): D1Database | undefined {
  const candidate =
    runtimeEnv?.[bindingName] ?? (cfEnv as unknown as Record<string, unknown> | undefined)?.[bindingName];

  if (
    candidate &&
    typeof candidate === 'object' &&
    'prepare' in candidate &&
    typeof (candidate as { prepare?: unknown }).prepare === 'function'
  ) {
    return candidate as D1Database;
  }

  return undefined;
}

/** Parse comma-separated bootstrap admin emails from ADMIN_EMAILS. */
export function getBootstrapAdminEmails(runtimeEnv?: Record<string, unknown>): Set<string> {
  const raw = resolveEnvVar('ADMIN_EMAILS', runtimeEnv) || '';
  return new Set(
    raw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean),
  );
}
