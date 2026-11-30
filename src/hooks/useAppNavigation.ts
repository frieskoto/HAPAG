import { useCallback, useEffect, useRef, useState, type SetStateAction } from 'react';
import type { AuthScreen, Role, SubScreen } from '../types';
import { buildAppUrl, getPageDescription, getTabPath, parseAppUrl, type AppNavigationState } from '../routes/navigation';
import { createNavigationHistory, type HistorySyncMode } from '../routes/history';

/** One route state lets existing multi-setter handlers commit one final browser history entry. */
export function useAppNavigation(defaultRole: Role = 'donor') {
  const [state, setState] = useState<AppNavigationState>(() => parseAppUrl(typeof window === 'undefined' ? '/' : window.location.pathname + window.location.search, defaultRole));
  const history = useRef<ReturnType<typeof createNavigationHistory> | null>(null);
  const syncMode = useRef<HistorySyncMode>('initial');
  if (!history.current && typeof window !== 'undefined') history.current = createNavigationHistory(window, defaultRole);

  const setField = useCallback(<K extends keyof AppNavigationState>(key: K, update: SetStateAction<AppNavigationState[K]>) => {
    setState((previous) => {
      const value = typeof update === 'function' ? (update as (value: AppNavigationState[K]) => AppNavigationState[K])(previous[key]) : update;
      if (Object.is(previous[key], value) && !previous.notFound) return previous;
      return { ...previous, [key]: value, notFound: false, unknownPath: undefined, search: '' };
    });
  }, []);
  const setAuthScreen = useCallback((value: SetStateAction<AuthScreen>) => setField('authScreen', value), [setField]);
  const setActiveRole = useCallback((value: SetStateAction<Role>) => setField('activeRole', value), [setField]);
  const setActiveTab = useCallback((value: SetStateAction<string>) => setField('activeTab', value), [setField]);
  const setRegRole = useCallback((value: SetStateAction<Role>) => setField('regRole', value), [setField]);
  const setSubScreen = useCallback((value: SetStateAction<SubScreen>) => {
    setState((previous) => {
      const sub = typeof value === 'function' ? value(previous.subScreen) : value;
      if (sub?.name === 'verify-docs' && previous.activeRole === 'admin') return { ...previous, activeTab: 'users', subScreen: null, notFound: false, search: '' };
      const profileChild = sub && ['settings', 'faqs', 'impact', 'org-needs'].includes(sub.name);
      return { ...previous, ...(profileChild ? { activeTab: 'profile' } : {}), subScreen: sub, notFound: false, unknownPath: undefined, search: '' };
    });
  }, []);
  const navigate = useCallback((path: string) => {
    syncMode.current = 'push';
    setState((previous) => parseAppUrl(path, previous.activeRole));
  }, []);
  const goBack = useCallback(() => {
    const parent = history.current?.goBack(state);
    if (parent) { syncMode.current = 'replace'; setState(parent); }
  }, [state]);

  useEffect(() => {
    const pop = () => {
      syncMode.current = 'pop';
      setState((previous) => parseAppUrl(window.location.pathname + window.location.search, previous.activeRole));
    };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  useEffect(() => {
    const canonical = parseAppUrl(buildAppUrl(state), state.activeRole);
    if (!state.notFound && canonical.notFound) { setState(canonical); return; }
    history.current?.sync(state, syncMode.current);
    syncMode.current = 'push';
    document.querySelector('meta[name="description"]')?.setAttribute('content', getPageDescription(state));
  }, [state]);

  return { ...state, setAuthScreen, setActiveRole, setActiveTab, setSubScreen, setRegRole, navigate, goBack, getTabHref: (tab: string) => getTabPath(state.activeRole, tab) };
}
