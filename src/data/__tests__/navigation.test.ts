import { describe, it, expect } from 'vitest';
import type { MouseEvent } from 'react';
import { followAppLink } from '../navigation';

function clickEvent(overrides: Record<string, unknown> = {}, target = '', download = false): MouseEvent<HTMLAnchorElement> {
  const event = {
    button: 0, defaultPrevented: false, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false,
    currentTarget: { target, hasAttribute: (attribute: string) => attribute === 'download' && download },
    preventDefault() { this.defaultPrevented = true; },
    ...overrides,
  };
  return event as unknown as MouseEvent<HTMLAnchorElement>;
}

describe('web navigation click behavior', () => {
  it('handles an ordinary primary click through the SPA callback', () => {
    const event = clickEvent();
    let navigations = 0;
    followAppLink(event, () => { navigations++; });
    expect(event.defaultPrevented).toBe(true);
    expect(navigations).toBe(1);
  });

  it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { button: 2 }])('preserves browser navigation for %j', overrides => {
    const event = clickEvent(overrides);
    let navigations = 0;
    followAppLink(event, () => { navigations++; });
    expect(event.defaultPrevented).toBe(false);
    expect(navigations).toBe(0);
  });

  it('leaves an already handled click alone', () => {
    const event = clickEvent({ defaultPrevented: true });
    let navigations = 0;
    followAppLink(event, () => { navigations++; });
    expect(navigations).toBe(0);
  });

  it.each(['_blank', '_parent', 'detail-pane'])('lets the browser handle a targeted link to %s', target => {
    const event = clickEvent({}, target);
    let navigations = 0;
    followAppLink(event, () => { navigations++; });
    expect(event.defaultPrevented).toBe(false);
    expect(navigations).toBe(0);
  });

  it('allows download links to use browser behavior', () => {
    const event = clickEvent({}, '', true);
    let navigations = 0;
    followAppLink(event, () => { navigations++; });
    expect(event.defaultPrevented).toBe(false);
    expect(navigations).toBe(0);
  });
});
