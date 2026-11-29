import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { User } from '../../types';

interface SettingsScreenProps {
  currentUser: User | undefined;
  onLogout: () => void;
  onResetDemo: () => void;
}

export function SettingsScreen({ currentUser, onLogout, onResetDemo }: SettingsScreenProps) {
  const [notifAlerts, setNotifAlerts] = useState(true);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#1E3A5F]">Account Settings</h2>
      <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[#1E3A5F]">Push & SmartMatch Alerts</span>
          <input
            type="checkbox"
            checked={notifAlerts}
            onChange={(e) => setNotifAlerts(e.target.checked)}
            className="w-4 h-4 accent-[#1E3A5F]"
          />
        </div>
        <div className="pt-2 border-t border-[#E2E8F0]">
          <span className="text-slate-500 block">Registered Phone</span>
          <strong className="text-[#1E3A5F]">{currentUser?.phone || 'N/A'}</strong>
        </div>
      </div>

      <button
        onClick={onLogout}
        className="w-full py-3 rounded-2xl bg-[#1E3A5F] text-white font-bold text-xs cursor-pointer"
      >
        Open Login / Registration Screen
      </button>

      <button
        onClick={onResetDemo}
        className="w-full py-3 rounded-2xl bg-[#F8FAFC] hover:bg-[#FEF2F2] text-[#A8372B] font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        Reset Demo Data to Initial Fixtures
      </button>
    </div>
  );
}
