import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

export function getDb(connectionString?: string) {
  const url = connectionString || import.meta.env.DATABASE_URL || process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not defined in environment');
  }

  const client = postgres(url, {
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false, // Required if using PgBouncer / Supavisor / Hyperdrive transaction pooling
  });

  return drizzle(client, { schema });
}

export { schema };