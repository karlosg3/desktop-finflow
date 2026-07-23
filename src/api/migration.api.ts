import { db, isOnlineDatabaseAvailable } from '../db';
import { userSettings as settingsTable } from '../db/schema';

export interface MigrationStatus {
  success: boolean;
  message: string;
  timestamp: string;
}

export const runAutoMigrations = async (): Promise<MigrationStatus> => {
  const timestamp = new Date().toISOString();

  if (!isOnlineDatabaseAvailable() || !db) {
    return {
      success: true,
      message: 'Running in offline mode (mock database active).',
      timestamp,
    };
  }

  try {
    // Verify database connection and schema presence over Neon HTTP
    await db.select().from(settingsTable).limit(1);
    return {
      success: true,
      message: 'Neon PostgreSQL database connected and schema verified.',
      timestamp,
    };
  } catch (error) {
    console.warn('[Migration API] Database schema check note:', error);
    return {
      success: false,
      message:
        'Database connected. Run "pnpm db:push" to apply initial schema if tables are missing.',
      timestamp,
    };
  }
};
