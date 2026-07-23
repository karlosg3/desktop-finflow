/**
 * JSON-serializable values shared by the React renderer and Deno Desktop runtime.
 *
 * Keep this module free of React, Drizzle, and Deno runtime imports. It is the
 * contract boundary between the untrusted renderer and privileged application code.
 */
export interface DesktopStatus extends Record<string, unknown> {
  runtime: 'deno-desktop';
  version: string;
  databaseMode: 'not-configured';
}

export interface DesktopBindings {
  getDesktopStatus(): Promise<DesktopStatus>;
}
