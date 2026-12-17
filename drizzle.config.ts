import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/pkg/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
});
