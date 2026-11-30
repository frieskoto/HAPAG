import { useState } from 'react';
import { Search } from 'lucide-react';
import { DonationCard } from '../../components/DonationCard';
import { StatusBadge } from '../../components/StatusBadge';
import type { Donation, User, VolunteerTask } from '../../types';
import { FOOD_CATEGORIES } from '../../data/constants';
import { getDonationCompletionError } from '../../utils/volunteerTasks';
import { formatDateTime } from '../../utils/dateTime';

interface DiscoverDonationsScreenProps {
  org: User | undefined;
  donations: Donation[];
  /** Volunteer tasks linked to the organization's claimed donations. */
  tasks?: VolunteerTask[];
  onViewDonation: (id: string) => void;
  onAdvanceStatus: (id: string, nextStatus: Donation['status'], note: string) => void;
  onCancelOffer: (id: string) => void;
  radiusKm?: number;
}

export function DiscoverDonationsScreen({
  org,
  donations,
  tasks = [],
  onViewDonation,
  onAdvanceStatus,
  onCancelOffer,
  radiusKm = 10,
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

  const myTasks = donations.filter(
    (d) => org && d.matchedOrgId === org.id && ['Accepted', 'Scheduled for Pickup'].includes(d.status)
  );

  return (
    <div className="space-y-3.5">
      <div>
        <h2 className="text-lg font-semibold text-[#1E3A5F]">Discover nearby donations</h2>
        <p className="text-sm text-slate-600">Approximate zones shown until a donation is accepted. Open an offer to review and claim it. Claim radius: {radiusKm} km.</p>
      </div>

      <div className="surface flex min-h-11 items-center gap-2 px-3.5 py-2.5">
        <Search className="w-4 h-4" />
        <input
          type="text"
          placeholder="Search bread, meals, Makati, Taguig..."
          aria-label="Search donations by food or city"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs focus:outline-none"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {['All', ...FOOD_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            aria-pressed={catFilter === cat}
            className={`min-h-11 px-3 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
              catFilter === cat ? 'bg-[#1E3A5F] text-white' : 'bg-[#F8FAFC] text-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {available.map((don) => (
          <DonationCard key={don.id} donation={don} onClick={() => onViewDonation(don.id)} />
        ))}
      </div>
      {available.length === 0 && <p className="surface p-6 text-sm text-slate-600">No donations match these filters. Try another category or search.</p>}

      <section className="space-y-2.5 pt-2">
        <div>
          <h3 className="text-sm font-semibold text-[#1E3A5F]">Your tasks ({myTasks.length})</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Offers you claimed. Delivery can only be signed off after the shop sends a pickup photo and the rider sends a delivery photo.
          </p>
        </div>

        {myTasks.length === 0 ? (
          <div className="surface p-4 text-center">
            <p className="text-xs text-slate-500">
              Offers you claim appear here with their pickup schedule and delivery proof.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
            {myTasks.map((don) => {
              const task = tasks.find((t) => t.donationId === don.id && t.status !== 'Cancelled');
              const scheduled = don.status === 'Scheduled for Pickup';
              const completionError = org ? getDonationCompletionError(don, org, task) : 'Sign in as an organization to sign off deliveries.';
              const pickupConfirmed = Boolean(don.pickupConfirmedAt || task?.pickupConfirmedAt);
              const deliveryPhoto = don.handoverPhotoUrl || task?.deliveryPhotoUrl;
              return (
                <article key={don.id} className="surface space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="break-words text-sm font-semibold text-[#1E3A5F]">{don.foodName}</h4>
                      <p className="mt-1 text-xs text-slate-600">{don.quantity} {don.unit} · {don.donorName}</p>
                      <p className="mt-1 text-xs text-slate-600">
                        {don.scheduledTime ? formatDateTime(don.scheduledTime) : 'Awaiting pickup schedule'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">Ref {don.refNumber}</p>
                    </div>
                    <StatusBadge status={don.status} />
                  </div>

                  <ul className="space-y-1 text-xs">
                    <li className={pickupConfirmed ? 'text-[var(--success)]' : 'text-[var(--warning)]'}>
                      Shop pickup photo: {pickupConfirmed ? 'received' : 'waiting'}
                    </li>
                    <li className={deliveryPhoto ? 'text-[var(--success)]' : 'text-[var(--warning)]'}>
                      Rider delivery photo: {deliveryPhoto ? 'received' : 'waiting'}
                    </li>
                  </ul>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDonation(don.id)}
                      className="min-h-11 flex-1 rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#1E3A5F] cursor-pointer"
                    >
                      Open task
                    </button>
                    {!pickupConfirmed && (
                      <button
                        type="button"
                        onClick={() => onCancelOffer(don.id)}
                        className="btn-danger min-h-11 flex-1 px-3 py-2 text-xs"
                      >
                        Cancel offer
                      </button>
                    )}
                  </div>

                  {scheduled && (
                    <>
                      <button
                        type="button"
                        disabled={Boolean(completionError)}
                        title={completionError ?? undefined}
                        onClick={() =>
                          onAdvanceStatus(
                            don.id,
                            'Distributed',
                            `Confirmed distributed to beneficiaries by ${org?.orgName || 'Organization'}.`
                          )
                        }
                        className="btn-success w-full px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Confirm delivered
                      </button>
                      {completionError && (
                        <p className="text-xs leading-relaxed text-[var(--warning)]">{completionError}</p>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
