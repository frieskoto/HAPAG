import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import App from '../App';
import { INITIAL_USERS } from '../data/fixtures';

vi.mock('../components/MapView', async () => {
  const { CITY_COORDS } = await import('../data/locations');
  return {
    CITY_COORDS,
    getCityCoords: (city: string) => CITY_COORDS[city] ?? CITY_COORDS['Metro Manila'],
    MapView: () => <div data-testid="route-map" />,
  };
});

function renderRoute(path: string, saved: Record<string, unknown> = {}) {
  const url = new URL(path, 'https://hapag.local');
  const storage = new Map(Object.entries({ active_role: 'donor', ...saved }).map(([key, value]) => [`hapag_v1_${key}`, JSON.stringify(value)]));
  const document = { title: '', querySelector: vi.fn(() => null) };
  const browser = {
    location: { pathname: url.pathname, search: url.search },
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
    history: { state: null, pushState: vi.fn(), replaceState: vi.fn(), back: vi.fn() },
    addEventListener: vi.fn(), removeEventListener: vi.fn(), scrollTo: vi.fn(), document,
  };
  vi.stubGlobal('window', browser);
  vi.stubGlobal('document', document);
  const markup = renderToStaticMarkup(<App />);
  return { markup, main: /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(markup)?.[1] ?? '' };
}

afterEach(() => vi.unstubAllGlobals());

describe('App route integration', () => {
  it('renders explicit Admin Home despite a persisted Shop role', () => {
    const { main } = renderRoute('/admin/home');
    expect(main).toContain('Admin home');
    expect(main).toContain('data-testid="route-map"');
    expect(main).not.toContain('Post surplus food');
  });

  it('uses the remembered role only for a bare-root visit', () => {
    expect(renderRoute('/', { active_role: 'admin' }).main).toContain('Admin home');
  });

  it('renders the actual new-donation form on a direct Shop deep link', () => {
    const { main } = renderRoute('/shop/donations/new', { active_role: 'organization' });
    expect(main).toContain('<form');
    expect(main).toContain('Post food donation');
    expect(main).toContain('Food safety certification:');
    expect(main).toContain('Post donation and notify organizations');
    expect(main).not.toContain('Ranked Shop offers');
  });

  it('renders personal Organization settings instead of its home screen', () => {
    const { main } = renderRoute('/organization/settings');
    expect(main).toContain('Account settings');
    expect(main).toContain('Show unread alert badges');
    expect(main).not.toContain('Claimable shop offers');
  });

  it('keeps Admin platform settings distinct from personal account settings', () => {
    const platform = renderRoute('/admin/platform-settings').main;
    const personal = renderRoute('/admin/settings').main;
    expect(platform).toContain('SmartMatch search distances (km)');
    expect(platform).not.toContain('Show unread alert badges');
    expect(personal).toContain('Show unread alert badges');
    expect(personal).not.toContain('SmartMatch search distances (km)');
  });

  it.each(['/not-a-page', '/volunteer/donations/new', '/organization/platform-settings'])('renders recovery for invalid or unsupported role route %s', (path) => {
    const { main } = renderRoute(path);
    expect(main).toContain('Page not found');
    expect(main).toContain('Go to Home');
    expect(main).not.toContain('<form');
  });

  it.each(['/shop/donations/does-not-exist', '/shop/donations/does-not-exist/schedule', '/organization/organizations/does-not-exist'])('renders record recovery rather than an empty screen for %s', (path) => {
    const { main } = renderRoute(path);
    expect(main).toContain('This record is unavailable');
    expect(main).toContain('Go to Home');
    expect(main).not.toContain('<form');
  });

  it('restores the registration role from its direct URL', () => {
    const { markup } = renderRoute('/register/organization', { active_role: 'volunteer' });
    expect(markup).toContain('Organization registration');
    expect(markup).toContain('registration-entity');
    expect(markup).toContain('<option selected="">Community Kitchen</option>');
    expect(markup).not.toContain('Volunteer registration');
  });

  it('renders the selected local account and its saved badge preference on direct settings entry', () => {
    const custom = { ...INITIAL_USERS[0], id: 'custom-shop', name: 'Local Owner', businessName: 'Local Shop', email: 'owner@local.test', showAlertBadges: false };
    const { main } = renderRoute('/shop/settings', { users: [...INITIAL_USERS, custom], selected_user_ids: { donor: custom.id } });
    expect(main).toContain('owner@local.test');
    expect(main).toContain('id="alert-badges"');
    expect(main).not.toMatch(/id="alert-badges"[^>]*checked/);
    expect(main).not.toContain('nena.bautista@panaderya-demo.ph');
  });
});
