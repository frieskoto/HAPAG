import { NAV_ITEMS, followAppLink } from '../data/navigation';
import { getTabPath } from '../routes/navigation';
import type { Role } from '../types';

interface BottomNavBarProps {
  activeRole: Role;
  activeTab: string;
  unreadNotifCount: number;
  onSelectTab: (tabId: string) => void;
}

export function BottomNavBar({ activeRole, activeTab, unreadNotifCount, onSelectTab }: BottomNavBarProps) {
  const items = NAV_ITEMS[activeRole].filter(item => !item.desktopOnly);

  return (
    <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--card)] pb-[max(0.375rem,env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:hidden">
      <div className="mx-auto flex w-full max-w-3xl items-stretch px-1">
        {items.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const badge = item.id === 'notifications' ? unreadNotifCount : 0;
          return (
            <a key={item.id} href={getTabPath(activeRole, item.id)}
              onClick={event => followAppLink(event, () => onSelectTab(item.id))}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[68px] min-w-0 flex-1 flex-col items-center justify-center gap-1.5 px-0.5 py-2 text-center transition-colors ${isActive ? 'bg-[var(--ice-soft)] text-[var(--ink)]' : 'text-[var(--muted)] hover:bg-[var(--wash)] hover:text-[var(--ink)]'}`}>
              <span aria-hidden="true" className={`absolute inset-x-3 top-0 h-0.5 rounded-full ${isActive ? 'bg-[var(--sapphire)]' : 'bg-transparent'}`} />
              <span className="relative">
                <Icon aria-hidden={true} className={`h-5 w-5 text-current ${isActive ? 'stroke-[2.2px]' : 'stroke-[1.8px]'}`} />
                {badge > 0 && <span className="num absolute -right-3 -top-2 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-[var(--alert)] px-1 text-[10px] font-bold text-[var(--alert-ink)] ring-2 ring-[var(--card)]" aria-label={`${badge} unread alerts`}>{badge > 99 ? '99+' : badge}</span>}
              </span>
              <span className="max-w-full text-xs font-medium leading-tight [overflow-wrap:anywhere]">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
