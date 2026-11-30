import { LogIn, RotateCcw } from 'lucide-react';
import { NAV_ITEMS, followAppLink } from '../data/navigation';
import { getRoleHomePath, getTabPath } from '../routes/navigation';
import type { Role, User } from '../types';

interface SidebarNavProps {
  activeRole: Role;
  activeTab: string;
  currentUser: User | undefined;
  unreadNotifCount: number;
  onSelectTab: (tabId: string) => void;
  onSwitchRole: (role: Role) => void;
  onOpenAuth: () => void;
  onResetDemo: () => void;
}

export function SidebarNav({
  activeRole, activeTab, currentUser, unreadNotifCount, onSelectTab, onSwitchRole, onOpenAuth, onResetDemo,
}: SidebarNavProps) {
  const roles: { id: Role; label: string }[] = [
    { id: 'donor', label: 'Shop' },
    { id: 'organization', label: 'Organization' },
    { id: 'volunteer', label: 'Volunteer' },
    { id: 'admin', label: 'Admin' },
  ];
  const items = NAV_ITEMS[activeRole];

  return (
    <aside className="group/sidebar sticky top-0 hidden h-dvh w-20 shrink-0 flex-col overflow-hidden overflow-y-auto overscroll-contain border-r border-[var(--line)] bg-[var(--card)] p-3 text-[var(--ink)] transition-[width] duration-200 ease-out hover:w-64 focus-within:w-64 lg:flex">
      <div className="space-y-6">
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--paper)] p-0.5">
            <img src="/hapag-mark.png" alt="HAPAG logo" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0 w-0 opacity-0 overflow-hidden transition-[width,opacity] duration-150 group-hover/sidebar:w-44 group-hover/sidebar:opacity-100 group-focus-within/sidebar:w-44 group-focus-within/sidebar:opacity-100">
            <p className="font-['Bricolage_Grotesque'] text-[17px] font-semibold leading-none tracking-tight text-[var(--ink)]">HAPAG</p>
            <p className="mt-1 truncate text-xs text-[var(--muted)]">{currentUser?.businessName || currentUser?.orgName || currentUser?.name}</p>
          </div>
        </div>

        <div className="group-hover/sidebar:block group-focus-within/sidebar:block">
          <p className="hidden px-1 pb-1.5 text-xs font-medium text-[var(--muted)] group-hover/sidebar:block group-focus-within/sidebar:block">Viewing as</p>
          <nav aria-label="Demo role" className="grid grid-cols-1 gap-1 rounded-lg bg-[var(--wash)] p-1 group-hover/sidebar:grid-cols-2 group-focus-within/sidebar:grid-cols-2">
            {roles.map(role => (
              <a key={role.id} href={getRoleHomePath(role.id)}
                onClick={event => followAppLink(event, () => onSwitchRole(role.id))}
                aria-current={activeRole === role.id ? 'true' : undefined}
                title={role.label}
                className={`flex min-h-11 items-center justify-center rounded-md px-2 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-[var(--sapphire)] ${activeRole === role.id ? 'bg-[var(--paper)] text-[var(--ink)]' : 'text-[var(--muted)] hover:bg-[var(--wash)] hover:text-[var(--ink)]'}`}>
                <span className="hidden group-hover/sidebar:inline group-focus-within/sidebar:inline">{role.label}</span>
                <span className="group-hover/sidebar:hidden group-focus-within/sidebar:hidden">{role.label.slice(0, 1)}</span>
              </a>
            ))}
          </nav>
        </div>

        <nav aria-label="Main navigation" className="space-y-0.5">
          {items.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge = item.id === 'notifications' ? unreadNotifCount : 0;
            return (
              <a key={item.id} href={getTabPath(activeRole, item.id)}
                onClick={event => followAppLink(event, () => onSelectTab(item.id))}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-md border-l-2 py-2 pl-2.5 pr-3 text-[13px] font-medium transition-colors focus-visible:outline-[var(--sapphire)] ${isActive ? 'border-[var(--sapphire)] bg-[var(--ice-soft)] text-[var(--ink)]' : 'border-transparent text-[var(--muted)] hover:bg-[var(--wash)] hover:text-[var(--ink)]'}`}>
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon aria-hidden={true} className="h-[18px] w-[18px] shrink-0" />
                  <span className="w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[width,opacity] duration-150 group-hover/sidebar:w-36 group-hover/sidebar:opacity-100 group-focus-within/sidebar:w-36 group-focus-within/sidebar:opacity-100">{item.label}</span>
                </span>
                {badge > 0 && <span className="num rounded-full bg-[var(--alert)] px-1.5 py-0.5 text-xs font-bold text-[var(--alert-ink)]" aria-label={`${badge} unread alerts`}>{badge > 99 ? '99+' : badge}</span>}
              </a>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto shrink-0 pt-6">
        <div className="space-y-1 border-t border-[var(--line)] pt-3">
          <a href="/welcome" onClick={event => followAppLink(event, onOpenAuth)} title="Demo accounts" className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[var(--wash)] hover:text-[var(--ink)] focus-visible:outline-[var(--sapphire)]">
            <LogIn aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[width,opacity] duration-150 group-hover/sidebar:w-36 group-hover/sidebar:opacity-100 group-focus-within/sidebar:w-36 group-focus-within/sidebar:opacity-100">Demo accounts</span>
          </a>
          <button onClick={onResetDemo} title="Reset demo data" className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-[var(--danger)] transition-colors hover:bg-[var(--danger-soft)] hover:text-[var(--danger-deep)] focus-visible:outline-[var(--danger)]">
            <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[width,opacity] duration-150 group-hover/sidebar:w-36 group-hover/sidebar:opacity-100 group-focus-within/sidebar:w-36 group-focus-within/sidebar:opacity-100">Reset demo data</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
