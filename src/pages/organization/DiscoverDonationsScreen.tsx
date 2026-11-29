import { useState } from 'react';
import { Search } from 'lucide-react';
import { DonationCard } from '../../components/DonationCard';
import type { Donation, User } from '../../types';

interface DiscoverDonationsScreenProps {
  org: User | undefined;
  donations: Donation[];
  onViewDonation: (id: string) => void;
  onAcceptOffer: (id: string) => void;
}

export function DiscoverDonationsScreen({
  donations,
  onViewDonation,
  onAcceptOffer,
}: DiscoverDonationsScreenProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const available = donations.filter((d) => {
    const matchesStatus = ['Available', 'Offered'].includes(d.status);
    const matchesSearch =
      d.foodName.toLowerCase().includes(search.toLowerCase()) ||
      d.donorCity.toLowerCase().includes(search.toLowerCase());
    const matchesCat = catFilter === 'All' || d.category === catFilter;
    return matchesStatus && matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-3.5">
      <div>
        <h2 className="text-lg font-extrabold text-[#1E3A5F]">Discover Nearby Donations</h2>
        <p className="text-[11px] text-slate-500">Approximate zones shown until donation offer is accepted.</p>
      </div>

      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-[#E2E8F0]">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search bread, meals, Makati, Taguig..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs focus:outline-none"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {['All', 'Bread and Bakery', 'Prepared Meals', 'Fruits and Vegetables'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 cursor-pointer ${
              catFilter === cat ? 'bg-[#1E3A5F] text-white' : 'bg-[#F8FAFC] text-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {available.map((don) => (
          <DonationCard
            key={don.id}
            donation={don}
            onClick={() => onViewDonation(don.id)}
            actionLabel="Accept Food"
            onAction={(e) => {
              e.stopPropagation();
              onAcceptOffer(don.id);
            }}
          />
        ))}
      </div>
    </div>
  );
}
