import type { DesktopBindings, DesktopStatus } from '../contracts/desktop-api';

type DesktopGlobal = typeof globalThis & {
  bindings?: DesktopBindings;
};

/**
 * Returns null when the UI runs in a regular browser (for example Vite dev mode).
 * React code must call application repositories rather than access Deno directly.
 */
export async function getDesktopStatus(): Promise<DesktopStatus | null> {
  const desktopBindings = (globalThis as DesktopGlobal).bindings;
  if (!desktopBindings) return null;
  return desktopBindings.getDesktopStatus();
}
