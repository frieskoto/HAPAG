import type { AuthScreen, Role, SubScreen } from '../types';
import { authRoutes, roleRoutes, sharedRoutes } from './registry';
import type { AppNavigationState } from './types';

export type { AppNavigationState } from './types';
export const ROLE_PATHS: Record<Role, string> = { donor: 'shop', organization: 'organization', volunteer: 'volunteer', admin: 'admin' };
export const ROLE_LABELS: Record<Role, string> = { donor: 'Shop', organization: 'Organization', volunteer: 'Volunteer', admin: 'Admin' };
const PATH_ROLES: Record<string, Role> = { shop: 'donor', organization: 'organization', volunteer: 'volunteer', admin: 'admin' };
const homeTab = (role: Role) => role === 'admin' ? 'dashboard' : 'home';
const initialState = (role: Role): AppNavigationState => ({ authScreen: 'app', activeRole: role, activeTab: homeTab(role), subScreen: null, regRole: 'donor', notFound: false });

export function getRoleHomePath(role: Role): string { return `/${ROLE_PATHS[role]}/home`; }
export function getTabPath(role: Role, tab: string): string {
  const route = [...roleRoutes[role], ...sharedRoutes].find((item) => item.tab === tab);
  return `/${ROLE_PATHS[role]}/${route?.path ?? encodeURIComponent(tab)}`;
}

function decodeIdentifier(value: string): string | null {
  try {
    const decoded = decodeURIComponent(value);
    return decoded && !/[\\/\u0000-\u001f]/.test(decoded) && decoded !== '.' && decoded !== '..' ? decoded : null;
  } catch { return null; }
}

export function parseAppUrl(input: string, fallbackRole: Role = 'donor'): AppNavigationState {
  let url: URL;
  try { url = new URL(input, 'https://hapag.local'); } catch { return { ...initialState(fallbackRole), notFound: true, unknownPath: input }; }
  const path = url.pathname.replace(/\/$/, '') || '/';
  const state = { ...initialState(fallbackRole), search: url.search };
  const missing = (): AppNavigationState => ({ ...state, notFound: true, unknownPath: url.pathname + url.search });
  try { decodeURIComponent(url.search); } catch { return missing(); }
  if (path === '/') return state;
  const authPaths: Partial<Record<string, AuthScreen>> = { '/welcome': 'welcome', '/login': 'login', '/account-access': 'forgot-password', '/register/role': 'role-select', '/register/saved': 'verify-email' };
  if (authPaths[path]) {
    const registrationRole = PATH_ROLES[url.searchParams.get('role') ?? 'shop'];
    return { ...state, authScreen: authPaths[path]!, regRole: registrationRole && registrationRole !== 'admin' ? registrationRole : 'donor' };
  }
  const segments = path.slice(1).split('/');
  if (segments[0] === 'register') {
    const role = PATH_ROLES[segments[1]];
    return segments.length === 2 && role && role !== 'admin' ? { ...state, authScreen: 'register', regRole: role } : missing();
  }
  const role = PATH_ROLES[segments[0]];
  if (!role) return missing();
  state.activeRole = role;
  state.activeTab = homeTab(role);
  const relative = segments.slice(1).join('/');
  const tab = [...roleRoutes[role], ...sharedRoutes].find((route) => route.tab && route.path === relative);
  if (tab) return { ...state, activeTab: tab.tab! };
  const sharedScreen: Record<string, SubScreen> = { settings: { name: 'settings' }, help: { name: 'faqs' }, impact: { name: 'impact' } };
  if (sharedScreen[relative]) return { ...state, activeTab: 'profile', subScreen: sharedScreen[relative] };
  if (relative === 'needs' && role === 'organization') return { ...state, activeTab: 'profile', subScreen: { name: 'org-needs' } };
  if (relative === 'donations/new' && role === 'donor') return { ...state, activeTab: 'donations', subScreen: { name: 'post-donation' } };
  if (segments[1] === 'donations' && (segments.length === 3 || segments.length === 4)) {
    const id = decodeIdentifier(segments[2]);
    if (!id || id === 'new') return missing();
    const activeTab = role === 'organization' ? 'smartmatch' : role === 'volunteer' ? 'assignments' : 'donations';
    if (segments.length === 3) return { ...state, activeTab, subScreen: { name: 'donation-detail', id } };
    if (segments[3] === 'schedule' && ['donor', 'organization'].includes(role)) return { ...state, activeTab, subScreen: { name: 'schedule-pickup', id } };
  }
  if (segments[1] === 'organizations' && segments.length === 3 && role !== 'volunteer') {
    const id = decodeIdentifier(segments[2]);
    const donationId = url.searchParams.get('donation');
    if (!id || (donationId !== null && (!donationId || /[\\/\u0000-\u001f]/.test(donationId)))) return missing();
    return { ...state, subScreen: { name: 'org-detail', id, ...(donationId ? { donationId } : {}) } };
  }
  return missing();
}

export function buildAppUrl(state: AppNavigationState): string {
  if (state.notFound) return state.unknownPath || '/not-found';
  const auth: Partial<Record<AuthScreen, string>> = { splash: '/welcome', welcome: '/welcome', login: '/login', 'role-select': '/register/role', 'forgot-password': '/account-access', 'verify-email': '/register/saved' };
  if (state.authScreen === 'register') return `/register/${ROLE_PATHS[state.regRole]}`;
  if (state.authScreen === 'verify-email' && state.regRole !== 'donor') return `/register/saved?role=${ROLE_PATHS[state.regRole]}`;
  if (state.authScreen !== 'app') return auth[state.authScreen] ?? '/welcome';
  const prefix = `/${ROLE_PATHS[state.activeRole]}`;
  const sub = state.subScreen;
  if (!sub) return getTabPath(state.activeRole, state.activeTab) + (state.search ?? '');
  switch (sub.name) {
    case 'post-donation': return state.activeRole === 'donor' ? `${prefix}/donations/new` : `${prefix}/not-found`;
    case 'donation-detail': return `${prefix}/donations/${encodeURIComponent(sub.id)}`;
    case 'schedule-pickup': return `${prefix}/donations/${encodeURIComponent(sub.id)}/schedule`;
    case 'org-detail': return `${prefix}/organizations/${encodeURIComponent(sub.id)}${sub.donationId ? `?donation=${encodeURIComponent(sub.donationId)}` : ''}`;
    case 'settings': return `${prefix}/settings`;
    case 'faqs': return `${prefix}/help`;
    case 'impact': return `${prefix}/impact`;
    case 'org-needs': return `${prefix}/needs`;
    case 'verify-docs': return state.activeRole === 'admin' ? '/admin/users' : `${prefix}/not-found`;
  }
}

export function getPageTitle(state: AppNavigationState): string {
  const path = buildAppUrl(state).split('?')[0];
  let title = 'Page not found';
  if (!state.notFound) {
    const relative = path.split('/').slice(2).join('/');
    const source = state.authScreen !== 'app' ? authRoutes.find((route) => route.path === path || (state.authScreen === 'register' && route.path === '/register/:role'))
      : [...roleRoutes[state.activeRole], ...sharedRoutes].find((route) => new RegExp(`^${route.path.replace(':id', '[^/]+')}$`).test(relative));
    title = source?.title ?? 'Home';
  }
  const role = state.authScreen === 'register' || state.authScreen === 'verify-email' ? state.regRole : state.activeRole;
  return `${title} | ${ROLE_LABELS[role]} | HAPAG`;
}

export function getPageDescription(state: AppNavigationState): string {
  return state.notFound ? 'This HAPAG page could not be found. Return to your role home.' : `${getPageTitle(state).replaceAll(' | ', ' — ')}. Coordinate surplus food donations, collection and community distribution.`;
}

export function getParentPath(state: AppNavigationState): string {
  if (state.authScreen !== 'app') return state.authScreen === 'register' ? '/register/role' : state.authScreen === 'forgot-password' || state.authScreen === 'verify-email' ? '/login' : state.authScreen === 'login' || state.authScreen === 'role-select' ? '/welcome' : getRoleHomePath(state.activeRole);
  const sub = state.subScreen;
  if (sub?.name === 'schedule-pickup') return `/${ROLE_PATHS[state.activeRole]}/donations/${encodeURIComponent(sub.id)}`;
  if (sub?.name === 'post-donation' || sub?.name === 'donation-detail') return getTabPath(state.activeRole, state.activeRole === 'organization' ? 'smartmatch' : state.activeRole === 'volunteer' ? 'assignments' : 'donations');
  if (sub && ['settings', 'faqs', 'impact', 'org-needs'].includes(sub.name)) return getTabPath(state.activeRole, 'profile');
  return getRoleHomePath(state.activeRole);
}
