import type { Notification, Role } from '../types';

export function getRoleNotifications(notifications: Notification[], role: Role): Notification[] {
  return notifications.filter(n => (n.targetRole === role || n.targetRole === 'all') && !n.dismissedBy?.includes(role))
    .map(n => ({ ...n, read: n.read || Boolean(n.readBy?.includes(role)) }));
}

export function markRoleNotificationsRead(notifications: Notification[], role: Role): Notification[] {
  return notifications.map(n => {
    if (n.targetRole === role) return { ...n, read: true };
    if (n.targetRole === 'all') return { ...n, readBy: [...new Set([...(n.readBy ?? []), role])] };
    return n;
  });
}

export function dismissRoleNotifications(notifications: Notification[], role: Role, id?: string): Notification[] {
  return notifications.flatMap(n => {
    if (id !== undefined && n.id !== id) return [n];
    if (n.targetRole === role) return [];
    if (n.targetRole === 'all') return [{ ...n, dismissedBy: [...new Set([...(n.dismissedBy ?? []), role])] }];
    return [n];
  });
}
