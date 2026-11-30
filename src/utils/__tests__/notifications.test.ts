import { describe, expect, it } from 'vitest';
import { getRoleNotifications, markRoleNotificationsRead, dismissRoleNotifications } from '../notifications';
import type { Notification } from '../../types';

const alerts: Notification[] = [
  { id: 'shared', targetRole: 'all', type: 'info', title: 'Shared', message: '', time: '', read: false },
  { id: 'shop', targetRole: 'donor', type: 'info', title: 'Shop', message: '', time: '', read: false },
  { id: 'org', targetRole: 'organization', type: 'info', title: 'Org', message: '', time: '', read: false },
];
describe('role notification isolation', () => {
  it('marks only the current role and shared role view read', () => {
    const next = markRoleNotificationsRead(alerts, 'donor');
    expect(getRoleNotifications(next, 'donor').every(n => n.read)).toBe(true);
    expect(getRoleNotifications(next, 'organization').every(n => !n.read)).toBe(true);
  });
  it('dismisses a shared alert for one role without removing other role views', () => {
    const next = dismissRoleNotifications(alerts, 'donor', 'shared');
    expect(getRoleNotifications(next, 'donor').map(n => n.id)).toEqual(['shop']);
    expect(getRoleNotifications(next, 'organization').map(n => n.id)).toEqual(['shared', 'org']);
  });
  it('clears only alerts visible to the current role', () => {
    const next = dismissRoleNotifications(alerts, 'donor');
    expect(getRoleNotifications(next, 'donor')).toEqual([]);
    expect(getRoleNotifications(next, 'organization').map(n => n.id)).toEqual(['shared', 'org']);
    expect(alerts).toHaveLength(3);
  });
});
