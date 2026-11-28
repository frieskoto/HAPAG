import React from 'react';
import { ShieldCheck, Sparkles, ChevronRight, Plus } from 'lucide-react';
import { DonationCard } from '../../components/DonationCard';

interface DonorDashboardProps {
  user: any;
  donations: any[];
  onPostDonation: () => void;
  onViewDonation: (id: string) => void;
  onOpenSmartMatch: (id: string) => void;
  onOpenImpact: () => void;
}

export function DonorDashboard({
  user,
  donations,
  onPostDonation,
  onViewDonation,
  onOpenSmartMatch,
  onOpenImpact,
}: DonorDashboardProps) {
  const activeCount = donations.filter((d) => !['Distributed', 'Cancelled'].includes(d.status)).length;
  const completedCount = donations.filter((d) => d.status === 'Distributed').length;
  const pendingReqCount = donations.filter((d) => ['Available', 'Offered'].includes(d.status)).length;

  return (
    <div className="space-y-4">
      {/* Hero Greeting Card */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white shadow-lg relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[#D8F3DC] text-[10px] font-bold">
            <ShieldCheck className="w-3 h-3 text-[#F48C06]" />
            {user.verificationStatus} Donor • {user.city}
          </span>
          <button
            onClick={onOpenImpact}
            className="text-[11px] font-bold text-[#F48C06] hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            Impact Report <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <h1 className="text-lg font-extrabold leading-snug">{user.businessName}</h1>
        <p className="text-[11px] text-[#D8F3DC]/90 mb-4 italic">
          "Walang Sobrang Pagkain Kung May Nangangailangan."
        </p>

        <button
          onClick={onPostDonation}
          className="w-full py-3 rounded-2xl bg-[#E85D04] hover:bg-[#F48C06] text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5px]" />
          Post Surplus Food Donation
        </button>
      </div>

      {/* 4 Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Total Posted</p>
          <p className="text-xl font-extrabold text-[#1B4332] mt-0.5">{donations.length}</p>
          <span className="text-[10px] text-[#2D6A4F] font-semibold">Listings created</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Active Donations</p>
          <p className="text-xl font-extrabold text-[#E85D04] mt-0.5">{activeCount}</p>
          <span className="text-[10px] text-stone-500">In matching / transit</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Completed</p>
          <p className="text-xl font-extrabold text-[#2D6A4F] mt-0.5">{completedCount}</p>
          <span className="text-[10px] text-stone-500">Confirmed distributed</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Needs Match / Pickup</p>
          <p className="text-xl font-extrabold text-[#1B4332] mt-0.5">{pendingReqCount}</p>
          <span className="text-[10px] text-[#E85D04] font-semibold">Actionable now</span>
        </div>
      </div>

      {/* SmartMatch Spotlight Banner */}
      <div className="p-3.5 rounded-2xl bg-[#D8F3DC]/65 border border-[#B7E4C7] flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="p-2 rounded-xl bg-[#1B4332] text-[#F48C06] shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-[#1B4332]">SmartMatch Ready for Assorted Bread</h3>
            <p className="text-[11px] text-stone-700 leading-snug mt-0.5">
              3 verified organizations evaluated. <span className="font-bold">Pasay Community Kitchen (94%)</span> is top match!
            </p>
          </div>
        </div>
        <button
          onClick={() => onOpenSmartMatch('don-101')}
          className="px-3 py-2 rounded-xl bg-[#1B4332] text-white text-[11px] font-bold shrink-0 hover:bg-[#2D6A4F] transition cursor-pointer"
        >
          View
        </button>
      </div>

      {/* Recent Donation Activities */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-extrabold text-[#1B4332]">Recent Donation Activities</h2>
        </div>
        <div className="space-y-2.5">
          {donations.map((don) => (
            <DonationCard
              key={don.id}
              donation={don}
              onClick={() => onViewDonation(don.id)}
              actionLabel={don.status === 'Available' ? 'Run SmartMatch' : 'Track Status'}
              onAction={(e) => {
                e.stopPropagation();
                if (don.status === 'Available') onOpenSmartMatch(don.id);
                else onViewDonation(don.id);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
