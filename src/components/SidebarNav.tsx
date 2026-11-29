import type { ComponentType } from 'react';
import {
  Home,
  Package,
  Sparkles,
  Bell,
  User as UserIcon,
  Truck,
  CheckCircle2,
  BarChart3,
  Users,
  FileText,
  Settings,
  RotateCcw,
  LogIn,
} from 'lucide-react';
import type { Role, User } from '../types';

interface SidebarNavItem {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: number;
}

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
  activeRole,
  activeTab,
  currentUser,
  unreadNotifCount,
  onSelectTab,
  onSwitchRole,
  onOpenAuth,
  onResetDemo,
}: SidebarNavProps) {
  const navConfigs: Record<Role, SidebarNavItem[]> = {
    donor: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'donations', label: 'My donations', icon: Package },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: UserIcon },
    ],
    organization: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'smartmatch', label: 'SmartMatch', icon: Sparkles },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: UserIcon },
    ],
    volunteer: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'assignments', label: 'Assignments', icon: Truck },
      { id: 'activities', label: 'Activity', icon: CheckCircle2 },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: UserIcon },
    ],
    admin: [
      { id: 'dashboard', label: 'Home', icon: BarChart3 },
      { id: 'users', label: 'Users', icon: Users },
      { id: 'donations', label: 'Donations', icon: Package },
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  };

  const roles: { id: Role; label: string }[] = [
    { id: 'donor', label: 'Shop' },
    { id: 'organization', label: 'Organization' },
    { id: 'volunteer', label: 'Volunteer' },
    { id: 'admin', label: 'Admin' },
  ];

  const items = navConfigs[activeRole] || navConfigs.donor;

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[#132943] bg-[#16304F] p-4 text-[#F8FAFC] md:flex">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5">
            <img src="/hapag-mark.png" alt="HAPAG logo" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <p className="font-['Bricolage_Grotesque'] text-[17px] font-semibold leading-none tracking-tight text-white">
              HAPAG
            </p>
            <p className="mt-1 truncate text-[11px] text-[#A9C6E4]">
              {currentUser?.businessName || currentUser?.orgName || currentUser?.name}
            </p>
          </div>
        </div>

        {/* Role switcher */}
        <div>
          <p className="px-1 pb-1.5 text-[11px] font-medium text-[#93B4D4]">Viewing as</p>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#132943] p-1">
            {roles.map((r) => (
              <button
                key={r.id}
                onClick={() => onSwitchRole(r.id)}
                className={`rounded-md px-2 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  activeRole === r.id
                    ? 'bg-[#F8FAFC] text-[#16304F]'
                    : 'text-[#A9C6E4] hover:bg-white/5 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full cursor-pointer items-center justify-between rounded-md border-l-2 py-2 pl-2.5 pr-3 text-[12.5px] font-medium transition ${
                  isActive
                    ? 'border-[#E59F1C] bg-[#24405F] text-white'
                    : 'border-transparent text-[#A9C6E4] hover:border-[#2A4A6E] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-[#E59F1C]' : ''}`} />
                  {item.label}
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="ref rounded-full bg-[#DC4C3E] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-[#24405F] pt-3">
        <button
          onClick={onOpenAuth}
          className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-[11.5px] font-medium text-[#A9C6E4] transition hover:bg-white/5 hover:text-white"
        >
          <LogIn className="h-4 w-4" />
          Sign-in flow
        </button>
        <button
          onClick={onResetDemo}
          className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-[11.5px] font-medium text-[#93B4D4] transition hover:bg-[#5C2B26] hover:text-[#FCDCD6]"
        >
          <RotateCcw className="h-4 w-4" />
          Reset demo data
        </button>
      </div>
    </aside>
  );
}
