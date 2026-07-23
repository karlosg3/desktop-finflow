import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';

const getDatabaseUrl = (): string | undefined => {
  if (typeof process !== 'undefined' && process.env?.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env;
  if (metaEnv) {
    return metaEnv.VITE_DATABASE_URL || metaEnv.DATABASE_URL;
  }
  return undefined;
};

const connectionString = getDatabaseUrl();

export const sql = connectionString ? neon(connectionString) : null;
export const db = sql ? drizzle(sql, { schema }) : null;

export const isOnlineDatabaseAvailable = (): boolean => Boolean(db);
