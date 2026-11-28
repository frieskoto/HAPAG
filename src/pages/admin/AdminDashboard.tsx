import React from 'react';
import { BarChart3, AlertTriangle, Users, Package, TrendingUp, ChevronRight } from 'lucide-react';

interface AdminDashboardProps {
  users: any[];
  donations: any[];
  issues: any[];
  onGoToUsers: () => void;
  onGoToDonations: () => void;
  onGoToReports: () => void;
}

export function AdminDashboardScreen({
  users,
  donations,
  issues,
  onGoToUsers,
  onGoToDonations,
  onGoToReports,
}: AdminDashboardProps) {
  const pendingVerifications = users.filter((u) => u.verificationStatus === 'Pending').length;
  const verifiedUsers = users.filter((u) => u.verified).length;
  const activeAte = donations.filter((d) => !['Distributed', 'Cancelled'].includes(d.status)).length;
  const openIssues = issues.filter((i) => i.status === 'Open').length;

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-lg font-extrabold">Admin Dashboard</h1>
          <BarChart3 className="w-5 h-5 text-[#F48C06]" />
        </div>
        <p className="text-xs text-[#D8F3DC] mb-4">Platform operations & food safety oversight</p>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Total Users</p>
          <p className="text-xl font-extrabold text-[#1B4332] mt-0.5">{users.length}</p>
          <span className="text-[10px] text-stone-500">All roles</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Verified</p>
          <p className="text-xl font-extrabold text-[#2D6A4F] mt-0.5">{verifiedUsers}</p>
          <span className="text-[10px] text-stone-500">Doc checked</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Active Donations</p>
          <p className="text-xl font-extrabold text-[#E85D04] mt-0.5">{activeAte}</p>
          <span className="text-[10px] text-stone-500">In system</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Open Issues</p>
          <p className="text-xl font-extrabold text-red-600 mt-0.5">{openIssues}</p>
          <span className="text-[10px] text-stone-500">Food safety</span>
        </div>
      </div>

      {/* Pending Verifications Alert */}
      {pendingVerifications > 0 && (
        <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-xl bg-orange-100 text-orange-600 shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-orange-900">
                {pendingVerifications} Pending Verification{pendingVerifications !== 1 ? 's' : ''}
              </h3>
              <p className="text-[11px] text-orange-800 leading-snug mt-0.5">
                Donor & organization documents awaiting admin review.
              </p>
            </div>
          </div>
          <button
            onClick={onGoToUsers}
            className="px-3 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-bold shrink-0 transition cursor-pointer"
          >
            Review
          </button>
        </div>
      )}

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={onGoToUsers}
          className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] hover:bg-[#FDFBF7] transition cursor-pointer text-left"
        >
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-[#2D6A4F]" />
            <span className="text-[11px] font-bold text-[#1B4332]">User Verification</span>
          </div>
          <p className="text-[9px] text-stone-500">Review & approve accounts</p>
        </button>
        <button
          onClick={onGoToDonations}
          className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] hover:bg-[#FDFBF7] transition cursor-pointer text-left"
        >
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-4 h-4 text-[#E85D04]" />
            <span className="text-[11px] font-bold text-[#1B4332]">Donations & Issues</span>
          </div>
          <p className="text-[9px] text-stone-500">Food safety oversight</p>
        </button>
      </div>

      {/* Reports & Analytics */}
      <div
        onClick={onGoToReports}
        className="p-3.5 rounded-2xl bg-gradient-to-br from-[#D8F3DC] to-[#E8F5E0] border border-[#B7E4C7] cursor-pointer hover:shadow-md transition"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-5 h-5 text-[#2D6A4F]" />
            <div>
              <h3 className="text-xs font-extrabold text-[#1B4332]">Impact Analytics</h3>
              <p className="text-[9px] text-stone-600">System-wide metrics & reports</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#2D6A4F]" />
        </div>
      </div>

      {/* System Health */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
        <h3 className="text-xs font-extrabold text-[#1B4332] mb-2">System Health</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-stone-600">Database Status</span>
            <span className="px-2 py-1 rounded-full bg-green-100 text-green-800 font-bold">🟢 Operational</span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-stone-600">SmartMatch Engine</span>
            <span className="px-2 py-1 rounded-full bg-green-100 text-green-800 font-bold">🟢 Active</span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-stone-600">Notifications Queue</span>
            <span className="px-2 py-1 rounded-full bg-green-100 text-green-800 font-bold">🟢 Running</span>
          </div>
        </div>
      </div>
    </div>
  );
}
