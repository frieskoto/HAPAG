import type { Role } from '../types';
import { buildAppUrl, getPageTitle, getParentPath, parseAppUrl } from './navigation';
import type { AppNavigationState } from './types';

export type HistorySyncMode = 'initial' | 'push' | 'replace' | 'pop';
interface NavigationBrowser {
  location: { pathname: string; search: string };
  history: { state: unknown; pushState(data: unknown, title: string, url: string): void; replaceState(data: unknown, title: string, url: string): void; back(): void };
  document: { title: string };
  scrollTo(options: { top: number; left: number; behavior: 'instant' }): void;
}
const MARKER = '__hapagNavigation';
let sessionCounter = 0;
function readMarker(value: unknown): { session: string; depth: number } | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const marker = (value as Record<string, unknown>)[MARKER] as { session?: unknown; depth?: unknown } | undefined;
  return marker && typeof marker.session === 'string' && typeof marker.depth === 'number' && Number.isInteger(marker.depth) && marker.depth >= 0
    ? { session: marker.session, depth: marker.depth } : undefined;
}

/** Browser adapter kept independent of React so real push/back/forward semantics can be tested. */
export function createNavigationHistory(browser: NavigationBrowser, fallbackRole: Role) {
  const session = readMarker(browser.history.state)?.session ?? `hapag-${Date.now()}-${++sessionCounter}`;
  let previousPath = browser.location.pathname;
  return {
    sync(state: AppNavigationState, mode: HistorySyncMode = 'push') {
      const currentUrl = browser.location.pathname + browser.location.search;
      const desiredUrl = buildAppUrl(state);
      const marker = readMarker(browser.history.state);
      const depth = marker?.session === session ? marker.depth : 0;
      const record = (nextDepth: number) => ({ ...(browser.history.state && typeof browser.history.state === 'object' ? browser.history.state : {}), [MARKER]: { session, depth: nextDepth } });
      if (mode === 'initial') {
        // A direct deep link is authoritative. Only the bare root redirects on first render.
        browser.history.replaceState(record(depth), '', browser.location.pathname === '/' && !state.notFound ? desiredUrl : currentUrl);
      } else if (mode !== 'pop' && currentUrl !== desiredUrl) {
        if (mode === 'replace') browser.history.replaceState(record(depth), '', desiredUrl);
        else browser.history.pushState(record(depth + 1), '', desiredUrl);
      }
      browser.document.title = getPageTitle(state);
      if (previousPath !== browser.location.pathname) browser.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      previousPath = browser.location.pathname;
    },
    goBack(state: AppNavigationState): AppNavigationState | null {
      const marker = readMarker(browser.history.state);
      if (marker?.session === session && marker.depth > 0) {
        browser.history.back();
        return null;
      }
      return parseAppUrl(getParentPath(state), fallbackRole);
    },
  };
}
