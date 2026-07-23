import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    // Deliberately fail database commands without an explicit connection string.
    // A placeholder URL makes it too easy to target the wrong database by mistake.
    url: process.env.DATABASE_URL ?? '',
  },
});
