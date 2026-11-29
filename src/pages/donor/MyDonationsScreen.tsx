import { useState } from 'react';
import { Package } from 'lucide-react';
import { DonationCard } from '../../components/DonationCard';
import type { Donation } from '../../types';

interface MyDonationsScreenProps {
  donations: Donation[];
  onSelectDonation: (id: string) => void;
  onOpenSchedule: (id: string) => void;
}

export function MyDonationsScreen({
  donations,
  onSelectDonation,
  onOpenSchedule,
}: MyDonationsScreenProps) {
  const [filter, setFilter] = useState('All');

  const filtered = donations.filter((d) => {
    if (filter === 'Active') return !['Distributed', 'Cancelled'].includes(d.status);
    if (filter === 'Completed') return d.status === 'Distributed';
    return true;
  });

  return (
    <div className="space-y-3.5">
      <div>
        <h2 className="text-lg font-extrabold text-[#1E3A5F]">My Donations</h2>
        <p className="text-[11px] text-slate-500">Manage listings, requests & pickup schedules</p>
      </div>

      <div className="flex gap-1.5 bg-[#F8FAFC] p-1 rounded-xl max-w-md">
        {['All', 'Active', 'Completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              filter === tab ? 'bg-white text-[#1E3A5F] shadow-sm' : 'text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white border border-[#E2E8F0] text-center">
          <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-bold text-[#1E3A5F]">No donations in this filter</p>
          <p className="text-[11px] text-slate-500 mt-1">Post surplus food to match with nearby communities.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((don) => (
            <DonationCard
              key={don.id}
              donation={don}
              onClick={() => onSelectDonation(don.id)}
              actionLabel={don.status === 'Accepted' ? 'Schedule Pickup' : 'View Tracking'}
              onAction={(e) => {
                e.stopPropagation();
                if (don.status === 'Accepted') onOpenSchedule(don.id);
                else onSelectDonation(don.id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
