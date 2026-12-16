import { getSecret } from 'astro:env/server';
import { env as cfEnv } from 'cloudflare:workers';

/** Resolve an environment variable across Cloudflare Workers bindings, Astro Secrets, and Node.js. */
export function resolveEnvVar(key: string, runtimeEnv?: Record<string, unknown>): string | undefined {
  const candidate =
    runtimeEnv?.[key] ??
    (cfEnv as Record<string, unknown> | undefined)?.[key] ??
    getSecret(key) ??
    process.env?.[key];

  return typeof candidate === 'string' && candidate.trim().length > 0 ? candidate : undefined;
}

/** Parse comma-separated bootstrap admin emails from ADMIN_EMAILS. */
export function getBootstrapAdminEmails(runtimeEnv?: Record<string, unknown>): Set<string> {
  const raw = resolveEnvVar('ADMIN_EMAILS', runtimeEnv) || '';
  return new Set(
    raw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
}
