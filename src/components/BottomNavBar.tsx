import React from 'react';
import {
  Home,
  Package,
  Sparkles,
  Bell,
  User,
  Truck,
  CheckCircle2,
  BarChart3,
  Users,
  FileText,
  Settings,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  badge?: number;
}

interface BottomNavBarProps {
  activeRole: 'donor' | 'organization' | 'volunteer' | 'admin';
  activeTab: string;
  unreadNotifCount: number;
  onSelectTab: (tabId: string) => void;
}

export function BottomNavBar({ activeRole, activeTab, unreadNotifCount, onSelectTab }: BottomNavBarProps) {
  const navConfigs: Record<string, NavItem[]> = {
    donor: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'donations', label: 'Donations', icon: Package },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    organization: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'smartmatch', label: 'SmartMatch', icon: Sparkles },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    volunteer: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'assignments', label: 'Tasks', icon: Truck },
      { id: 'activities', label: 'Activity', icon: CheckCircle2 },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    admin: [
      { id: 'dashboard', label: 'Home', icon: BarChart3 },
      { id: 'users', label: 'Users', icon: Users },
      { id: 'donations', label: 'Donations', icon: Package },
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  };

  const items = navConfigs[activeRole] || navConfigs.donor;

  return (
    <nav className="sticky bottom-0 z-20 flex shrink-0 items-stretch justify-around border-t border-[#E2E8F0] bg-white px-1 pb-1 pt-0 md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 py-2 transition ${
              isActive ? 'text-[#1E3A5F]' : 'text-[#64748B] hover:text-[#1E3A5F]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-0 h-[2px] w-8 rounded-full transition-colors ${
                isActive ? 'bg-[#DC4C3E]' : 'bg-transparent'
              }`}
            />
            <div className="relative">
              <Icon className={`h-[19px] w-[19px] ${isActive ? 'stroke-[2.2px]' : 'stroke-[1.7px]'}`} />
              {item.badge && item.badge > 0 && (
                <span className="ref absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#DC4C3E] text-[9px] font-semibold text-white">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-[10.5px] font-medium leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
