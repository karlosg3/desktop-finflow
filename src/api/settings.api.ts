import { db, isOnlineDatabaseAvailable } from '../db';
import { userSettings as settingsTable } from '../db/schema';
import { UserSettings, ConsoleTheme } from '../interfaces';

let memorySettings: UserSettings = {
  gamertag: 'K4',
  activeTheme: 'wii',
  showValues: true,
};

export const fetchSettings = async (): Promise<UserSettings> => {
  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [record] = await db.select().from(settingsTable);
      if (record) {
        return {
          id: record.id,
          gamertag: record.gamertag,
          activeTheme: record.activeTheme as ConsoleTheme,
          showValues: record.showValues,
          updatedAt: record.updatedAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Settings API] Neon DB read failed, using memory store:', err);
    }
  }
  return memorySettings;
};

export const updateSettings = async (partial: Partial<UserSettings>): Promise<UserSettings> => {
  memorySettings = { ...memorySettings, ...partial };

  if (isOnlineDatabaseAvailable() && db) {
    try {
      const [updated] = await db
        .insert(settingsTable)
        .values({
          gamertag: memorySettings.gamertag,
          activeTheme: memorySettings.activeTheme,
          showValues: memorySettings.showValues,
        })
        .returning();

      if (updated) {
        return {
          id: updated.id,
          gamertag: updated.gamertag,
          activeTheme: updated.activeTheme as ConsoleTheme,
          showValues: updated.showValues,
          updatedAt: updated.updatedAt || undefined,
        };
      }
    } catch (err) {
      console.warn('[Settings API] Neon DB update failed, updated memory store:', err);
    }
  }

  return memorySettings;
};
