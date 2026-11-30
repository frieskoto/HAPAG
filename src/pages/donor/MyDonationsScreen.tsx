import { useState } from 'react';
import { Package, Plus } from 'lucide-react';
import { DonationCard } from '../../components/DonationCard';
import type { Donation } from '../../types';

interface MyDonationsScreenProps {
  donations: Donation[];
  onSelectDonation: (id: string) => void;
  onOpenSchedule: (id: string) => void;
  onPostDonation: () => void;
  postError?: string | null;
}

export function MyDonationsScreen({
  donations,
  onSelectDonation,
  onOpenSchedule,
  onPostDonation,
  postError,
}: MyDonationsScreenProps) {
  const [filter, setFilter] = useState('All');

  const filtered = donations.filter((d) => {
    if (filter === 'Active') return !['Distributed', 'Cancelled'].includes(d.status);
    if (filter === 'Completed') return d.status === 'Distributed';
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-lg font-semibold text-[#1E3A5F]">My donations</h2>
        <p className="text-xs text-slate-500">Manage listings, requests & pickup schedules</p>
        </div><button onClick={onPostDonation} disabled={Boolean(postError)} title={postError ?? undefined} className="btn-success px-4 py-2 text-sm"><Plus className="h-4 w-4" />Post surplus food</button>
      </div>
      {postError && <p className="text-sm text-[var(--muted)]">{postError}</p>}

      <div className="flex gap-1.5 bg-[#F8FAFC] p-1 rounded-xl max-w-md">
        {['All', 'Active', 'Completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            aria-pressed={filter === tab}
            className={`min-h-11 flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              filter === tab ? 'bg-white text-[#1E3A5F] ' : 'text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="surface p-8 text-center">
          <Package className="w-10 h-10 mx-auto mb-2" />
          <p className="text-xs font-bold text-[#1E3A5F]">No donations in this filter</p>
          <p className="text-xs text-slate-500 mt-1">Post surplus food to match with nearby communities.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filtered.map((don) => (
            <DonationCard
              key={don.id}
              donation={don}
              onClick={() => onSelectDonation(don.id)}
              actionLabel={don.status === 'Accepted' ? 'Schedule pickup' : 'View details'}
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
