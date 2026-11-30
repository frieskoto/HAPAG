import { describe, expect, it, vi } from 'vitest';
import { createNavigationHistory } from '../history';
import { parseAppUrl } from '../navigation';

function mockBrowser(path: string) {
  const entries = [{ url: path, state: null as unknown }];
  let index = 0;
  const browser = {
    location: { pathname: '', search: '' },
    document: { title: '' },
    scrollTo: vi.fn(),
    history: {
      get state() { return entries[index].state; },
      pushState: vi.fn((state: unknown, _title: string, url: string) => { entries.splice(index + 1); entries.push({ state, url }); index++; update(); }),
      replaceState: vi.fn((state: unknown, _title: string, url: string) => { entries[index] = { state, url }; update(); }),
      back: vi.fn(() => { if (index) { index--; update(); } }),
      forward: () => { if (index < entries.length - 1) { index++; update(); } },
    },
  };
  function update() { const url = new URL(entries[index].url, 'https://hapag.local'); browser.location.pathname = url.pathname; browser.location.search = url.search; }
  update();
  return { browser, entries };
}

describe('browser navigation history', () => {
  it('replaces a root URL with query parameters using the remembered role home', () => {
    const { browser, entries } = mockBrowser('/?filter=open');
    const history = createNavigationHistory(browser, 'organization');
    history.sync(parseAppUrl('/?filter=open', 'organization'), 'initial');
    expect(browser.location.pathname).toBe('/organization/home');
    expect(browser.location.search).toBe('?filter=open');
    expect(entries).toHaveLength(1);
  });
  it('replaces root once and creates one entry for a completed page transition', () => {
    const { browser, entries } = mockBrowser('/');
    const history = createNavigationHistory(browser, 'admin');
    history.sync(parseAppUrl('/', 'admin'), 'initial');
    expect(browser.location.pathname).toBe('/admin/home');
    expect(entries).toHaveLength(1);
    history.sync(parseAppUrl('/admin/users', 'admin'));
    expect(entries).toHaveLength(2);
    history.sync(parseAppUrl('/admin/users', 'admin'));
    expect(entries).toHaveLength(2);
  });
  it('reads back and forward URLs without creating feedback entries', () => {
    const { browser, entries } = mockBrowser('/shop/home');
    const history = createNavigationHistory(browser, 'donor');
    history.sync(parseAppUrl('/shop/home', 'donor'), 'initial');
    history.sync(parseAppUrl('/shop/donations', 'donor'));
    expect(history.goBack(parseAppUrl('/shop/donations', 'donor'))).toBeNull();
    expect(browser.history.back).toHaveBeenCalledOnce();
    history.sync(parseAppUrl(browser.location.pathname, 'donor'), 'pop');
    expect(browser.location.pathname).toBe('/shop/home');
    browser.history.forward();
    history.sync(parseAppUrl(browser.location.pathname, 'donor'), 'pop');
    expect(browser.location.pathname).toBe('/shop/donations');
    expect(entries).toHaveLength(2);
  });
  it('keeps a direct deep entry within HAPAG when Back has no in-app ancestor', () => {
    const { browser, entries } = mockBrowser('/shop/donations/don-1/schedule');
    const history = createNavigationHistory(browser, 'donor');
    const initial = parseAppUrl(browser.location.pathname, 'donor');
    history.sync(initial, 'initial');
    const parent = history.goBack(initial)!;
    expect(parent.subScreen).toEqual({ name: 'donation-detail', id: 'don-1' });
    history.sync(parent, 'replace');
    expect(browser.history.back).not.toHaveBeenCalled();
    expect(entries).toHaveLength(1);
    expect(browser.location.pathname).toBe('/shop/donations/don-1');
  });
  it('retains unknown URLs and scrolls only when the pathname changes', () => {
    const { browser } = mockBrowser('/missing');
    const history = createNavigationHistory(browser, 'donor');
    history.sync(parseAppUrl('/missing', 'donor'), 'initial');
    expect(browser.location.pathname).toBe('/missing');
    expect(browser.document.title).toContain('Page not found');
    history.sync(parseAppUrl('/shop/home', 'donor'));
    const count = browser.scrollTo.mock.calls.length;
    history.sync(parseAppUrl('/shop/home?filter=open', 'donor'));
    expect(browser.scrollTo).toHaveBeenCalledTimes(count);
  });
  it('keeps an explicitly navigated missing URL paired with its not-found screen', () => {
    const { browser } = mockBrowser('/shop/home');
    const history = createNavigationHistory(browser, 'donor');
    history.sync(parseAppUrl('/shop/home', 'donor'), 'initial');
    history.sync(parseAppUrl('/organization/users', 'donor'));
    expect(browser.location.pathname).toBe('/organization/users');
    expect(browser.document.title).toContain('Page not found');
  });
});
