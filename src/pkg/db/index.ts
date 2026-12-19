import { drizzle, type AnyD1Database, type DrizzleD1Database } from 'drizzle-orm/d1';
import { resolveD1Binding } from '@/pkg/env';
import * as schema from './schema';

export type AppDb = DrizzleD1Database<typeof schema>;

function isD1Database(value: unknown): value is AnyD1Database {
  return Boolean(
    value &&
    typeof value === 'object' &&
    'prepare' in value &&
    typeof (value as { prepare?: unknown }).prepare === 'function',
  );
}

export function getDb(d1OrEnv?: AnyD1Database | Record<string, unknown>): AppDb {
  const binding = isD1Database(d1OrEnv) ? d1OrEnv : resolveD1Binding(d1OrEnv);
  if (!binding) {
    throw new Error(
      'D1 database binding "DB" is not configured. Check wrangler.jsonc d1_databases and run with Cloudflare runtime (`pnpm run dev`).',
    );
  }

  return drizzle(binding, { schema });
}

export { schema };
export type { StaffInvitationRecord, UserRecord } from './schema.types';
