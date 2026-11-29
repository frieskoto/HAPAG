import { Building2, BarChart3, HelpCircle, Settings, LogOut, ChevronRight } from 'lucide-react';
import type { Role, User } from '../../types';

interface ProfileScreenProps {
  user: User | undefined;
  activeRole: Role;
  onOpenImpact: () => void;
  onOpenOrgNeeds: () => void;
  onOpenFaqs: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export function ProfileScreen({
  user,
  activeRole,
  onOpenImpact,
  onOpenOrgNeeds,
  onOpenFaqs,
  onOpenSettings,
  onLogout,
}: ProfileScreenProps) {
  if (!user) return null;
  const displayName = user.businessName || user.orgName || user.name;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-2xl bg-[#1E3A5F] text-[#DBEAFE] flex items-center justify-center text-xl font-black shrink-0">
          {displayName.charAt(0)}
        </div>
        <div>
          <span className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A5F] text-[10px] font-bold">
            ✓ {user.verificationStatus} {activeRole.toUpperCase()}
          </span>
          <h2 className="text-base font-extrabold text-[#1E3A5F] mt-1">{displayName}</h2>
          <p className="text-[11px] text-slate-500">
            {user.email} • {user.city}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
        {activeRole === 'organization' && (
          <button
            onClick={onOpenOrgNeeds}
            className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[#1E3A5F] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Building2 className="w-4 h-4 text-[#DC4C3E]" /> Organization Needs & Capacity
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        )}
        <button
          onClick={onOpenImpact}
          className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[#1E3A5F] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4 text-[#3B6EA5]" /> Impact Reports & Analytics
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
        <button
          onClick={onOpenFaqs}
          className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[#1E3A5F] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <HelpCircle className="w-4 h-4 text-[#3B6EA5]" /> Help, Food Safety Rules & FAQs
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
        <button
          onClick={onOpenSettings}
          className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[#1E3A5F] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Settings className="w-4 h-4 text-[#3B6EA5]" /> Account Settings
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      <button
        onClick={onLogout}
        className="w-full py-3 rounded-2xl bg-[#F8FAFC] text-[#A8372B] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
      >
        <LogOut className="w-4 h-4" /> Sign Out / Switch Auth Screen
      </button>
    </div>
  );
}
