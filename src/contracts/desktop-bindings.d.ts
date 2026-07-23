import type { DesktopBindings } from './desktop-api';

declare global {
  /** Available only when the React bundle is rendered by Deno Desktop. */
  const bindings: DesktopBindings | undefined;
}

export {};
