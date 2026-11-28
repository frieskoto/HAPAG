import React from 'react';
import {
  Home,
  Package,
  Sparkles,
  Bell,
  User,
  Compass,
  Heart,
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
      { id: 'donations', label: 'My Donations', icon: Package },
      { id: 'smartmatch', label: 'SmartMatch', icon: Sparkles },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    organization: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'discover', label: 'Discover', icon: Compass },
      { id: 'offers', label: 'Offers', icon: Heart },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    volunteer: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'assignments', label: 'Assignments', icon: Truck },
      { id: 'activities', label: 'Activities', icon: CheckCircle2 },
      { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
      { id: 'profile', label: 'Profile', icon: User },
    ],
    admin: [
      { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
      { id: 'users', label: 'Users', icon: Users },
      { id: 'donations', label: 'Donations', icon: Package },
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  };

  const items = navConfigs[activeRole] || navConfigs.donor;

  return (
    <nav className="bg-white border-t border-[#F3ECE1] px-2 py-2 flex items-center justify-around shrink-0 shadow-[0_-4px_16px_rgba(27,67,50,0.06)] z-20">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition min-w-[60px] cursor-pointer ${
              isActive ? 'text-[#E85D04] bg-[#F48C06]/10' : 'text-stone-500 hover:text-[#1B4332]'
            }`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4px]' : 'stroke-[1.9px]'}`} />
              {item.badge && item.badge > 0 && (
                <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#E85D04] text-white text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </div>
            <span className={`text-[10px] mt-0.5 font-semibold ${isActive ? 'text-[#1B4332]' : ''}`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
