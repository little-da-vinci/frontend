import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { env as cfEnv } from 'cloudflare:workers';
import { getDb, schema } from '../db';

function resolveEnvVar(key: string, runtimeEnv?: Record<string, any>): string | undefined {
  return (
    runtimeEnv?.[key] ||
    (cfEnv as Record<string, any> | undefined)?.[key] ||
    (import.meta.env as Record<string, any> | undefined)?.[key] ||
    process.env?.[key]
  );
}

export function createAuth(env?: Record<string, any>, request?: Request) {
  const dbUrl = resolveEnvVar('DATABASE_URL', env);
  const db = getDb(dbUrl);

  const secret = resolveEnvVar('BETTER_AUTH_SECRET', env);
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
    secret: secret || 'dev-secret-replace-with-sops-managed-key-min-32-chars',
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

