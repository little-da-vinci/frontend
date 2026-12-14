import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { env as cfEnv } from 'cloudflare:workers';
import { getSecret } from 'astro:env/server';
import { getDb, schema } from '../db';

function resolveEnvVar(key: string, runtimeEnv?: Record<string, unknown>): string | undefined {
  const candidate =
    runtimeEnv?.[key] ??
    (cfEnv as Record<string, unknown> | undefined)?.[key] ??
    getSecret(key) ??
    process.env?.[key];
  return typeof candidate === 'string' && candidate.trim().length > 0 ? candidate : undefined;
}

export function createAuth(env?: Record<string, unknown>, request?: Request) {
  const dbUrl = resolveEnvVar('DATABASE_URL', env);
  const db = getDb(dbUrl);

  const secret = resolveEnvVar('BETTER_AUTH_SECRET', env);
  if (!secret) {
    throw new Error(
      'BETTER_AUTH_SECRET is not defined in environment. Run `pnpm run dev` (decrypts secrets.dev.enc.yaml via SOPS) or configure Worker secrets.',
    );
  }
  const requestOrigin = request ? new URL(request.url).origin : undefined;
  const baseURL = requestOrigin || resolveEnvVar('BETTER_AUTH_URL', env) || 'http://localhost:4321';
  const googleClientId = resolveEnvVar('GOOGLE_CLIENT_ID', env);
  const googleClientSecret = resolveEnvVar('GOOGLE_CLIENT_SECRET', env);

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    secret,
    baseURL,
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
    },
    socialProviders: {
      google: {
        enabled: Boolean(googleClientId && googleClientSecret),
        clientId: googleClientId || '',
        clientSecret: googleClientSecret || '',
      },
    },
  });
}

