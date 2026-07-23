export type ConsoleTheme = 'wii' | 'xbox360' | 'ps3' | 'gamecube' | 'mobile';

export interface UserSettings {
  id?: string;
  gamertag: string;
  activeTheme: ConsoleTheme;
  showValues: boolean;
  updatedAt?: Date;
}
