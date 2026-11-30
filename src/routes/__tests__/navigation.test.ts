import { describe, expect, it } from 'vitest';
import { buildAppUrl, getPageTitle, getRoleHomePath, getTabPath, parseAppUrl } from '../navigation';

describe('application URLs', () => {
  it.each([
    ['/shop/home', 'donor', 'home'], ['/shop/donations', 'donor', 'donations'],
    ['/organization/smart-match', 'organization', 'smartmatch'], ['/organization/discover', 'organization', 'discover'],
    ['/volunteer/activity', 'volunteer', 'activities'], ['/admin/home', 'admin', 'dashboard'],
    ['/admin/platform-settings', 'admin', 'settings'], ['/admin/settings', 'admin', 'profile'],
  ])('restores %s independently of the saved role', (path, role, tab) => {
    const state = parseAppUrl(path, 'volunteer');
    expect(state).toMatchObject({ activeRole: role, activeTab: tab, notFound: false });
    expect(buildAppUrl(state)).toBe(path);
  });
  it.each([
    '/shop/donations/new', '/shop/donations/don-1', '/shop/donations/don-1/schedule',
    '/organization/donations/don-1/schedule', '/organization/needs', '/volunteer/settings',
    '/admin/help', '/admin/impact', '/login', '/welcome', '/account-access',
    '/register/role', '/register/shop', '/register/organization', '/register/volunteer', '/register/saved',
  ])('round-trips %s', (path) => {
    expect(buildAppUrl(parseAppUrl(path, 'donor'))).toBe(path);
  });
  it('preserves encoded identifiers and organization context query', () => {
    const path = '/shop/organizations/org%20%23%E4%B8%80?donation=don%20%231';
    const state = parseAppUrl(path, 'admin');
    expect(state.subScreen).toEqual({ name: 'org-detail', id: 'org #一', donationId: 'don #1' });
    expect(buildAppUrl(state)).toBe(path);
  });
  it.each(['/shop/donations/%ZZ', '/shop/donations/%2Fsecret', '/shop/organizations/id?donation=%ZZ', '/volunteer/organizations/id', '/volunteer/donations/new', '/admin/needs', '/organization/users', '/register/admin', '/unknown', '/shop/donations/id/extra'])('returns not found for invalid path %s', (path) => {
    const state = parseAppUrl(path, 'donor');
    expect(state.notFound).toBe(true);
    expect(buildAppUrl(state)).toBe(path);
  });
  it('uses the saved role only for root entry', () => {
    expect(buildAppUrl(parseAppUrl('/', 'admin'))).toBe('/admin/home');
    expect(getRoleHomePath('donor')).toBe('/shop/home');
    expect(getTabPath('organization', 'notifications')).toBe('/organization/alerts');
  });
  it('restores the selected registration role and distinguishes browser page titles', () => {
    expect(parseAppUrl('/register/organization', 'donor').regRole).toBe('organization');
    expect(getPageTitle(parseAppUrl('/shop/donations', 'donor'))).toBe('Shop donations | Shop | HAPAG');
    expect(getPageTitle(parseAppUrl('/admin/settings', 'donor'))).toBe('Account settings | Admin | HAPAG');
  });
  it('restores the role after registration has been saved', () => {
    const state = { ...parseAppUrl('/register/organization', 'donor'), authScreen: 'verify-email' as const };
    expect(buildAppUrl(state)).toBe('/register/saved?role=organization');
    expect(parseAppUrl(buildAppUrl(state), 'donor').regRole).toBe('organization');
  });
  it.each(['/shop/settings', '/organization/help', '/volunteer/impact'])('restores the profile parent navigation for shared page %s', (path) => {
    expect(parseAppUrl(path, 'donor').activeTab).toBe('profile');
  });
});
