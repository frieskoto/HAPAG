import type { ComponentType, MouseEvent } from 'react';
import { Home, Package, Compass, Search, Bell, User, Truck, CheckCircle2, Users, FileText, Settings } from 'lucide-react';
import type { Role } from '../types';

interface NavItem {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  desktopOnly?: boolean;
}

const home: NavItem = { id: 'home', label: 'Home', icon: Home };
const alerts: NavItem = { id: 'notifications', label: 'Alerts', icon: Bell };
const profile: NavItem = { id: 'profile', label: 'Profile', icon: User };
const donations: NavItem = { id: 'donations', label: 'Donations', icon: Package };

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  donor: [home, { ...donations, label: 'My donations' }, alerts, profile],
  organization: [
    home,
    { id: 'smartmatch', label: 'SmartMatch', icon: Compass },
    { id: 'discover', label: 'Discover', icon: Search },
    alerts, profile,
  ],
  volunteer: [
    home,
    { id: 'assignments', label: 'Assignments', icon: Truck },
    { id: 'activities', label: 'Activity', icon: CheckCircle2 },
    alerts, profile,
  ],
  admin: [
    { ...home, id: 'dashboard' },
    { id: 'users', label: 'Users', icon: Users },
    donations,
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Platform settings', icon: Settings, desktopOnly: true },
    { ...alerts, desktopOnly: true },
    profile,
  ],
};

export function followAppLink(event: MouseEvent<HTMLAnchorElement>, navigate: () => void): void {
  const target = event.currentTarget.target;
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (target && target !== '_self') || event.currentTarget.hasAttribute('download')) return;
  event.preventDefault();
  navigate();
}
