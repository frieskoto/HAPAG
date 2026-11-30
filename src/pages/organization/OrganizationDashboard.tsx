import React from 'react';
import { Heart, MapPin, Settings } from 'lucide-react';
import { MapView, getCityCoords } from '../../components';
import { getDonationClaimError, getRemainingOrgCapacity } from '../../utils/donationEligibility';

interface OrganizationDashboardProps {
  org: any;
  donations: any[];
  onOpenNeeds: () => void;
  onOpenSmartMatch: () => void;
  onOpenDiscover: () => void;
  onViewDonation: (id: string) => void;
  radiusKm?: number;
}

export function OrganizationDashboard({
  org,
  donations,
  onOpenNeeds,
  onOpenSmartMatch,
  onOpenDiscover,
  radiusKm = 10,
}: OrganizationDashboardProps) {
  const claimableDonations = donations.filter((donation) => getDonationClaimError(org, donation, radiusKm, donations) === null);
  const offerCount = claimableDonations.length;
  const acceptedCount = donations.filter(
    (d) => d.matchedOrgId === org.id && ['Accepted', 'Scheduled for Pickup'].includes(d.status)
  ).length;
  const remainingCapacity = getRemainingOrgCapacity(org, donations);

  const acceptedCategories: string[] = org.acceptedCategories ?? [];
  const storageFacilities: string[] = org.storageFacilities ?? [];

  return (
    <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <section className="min-w-0 self-start rounded-[14px] bg-[#1E3A5F] p-5 text-[#F8FAFC] xl:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-[#DBEAFE]">
            <Heart className="h-3 w-3" />
            {org.verificationStatus} organization, {org.city}
          </span>
          <button
            onClick={onOpenNeeds}
            aria-label="Update needs and capacity"
            title="Update needs and capacity"
            className="min-h-11 -mr-1 -mt-1 shrink-0 cursor-pointer rounded-lg bg-white/10 p-1.5 text-[#DBEAFE] transition hover:bg-white/20 hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        <h1 className="mt-4 text-[22px] font-semibold leading-[1.2] tracking-tight text-white xl:text-[26px]">
          {org.orgName}
        </h1>
        <p className="mt-1.5 text-[12px] text-[#A9C6E4]">
          {org.orgType}, serves {org.peopleServed} people daily
        </p>

        {org.currentNeedsText && (
          <div className="mt-2.5">
            <p className="text-xs font-medium text-[#93B4D4]">Current request</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#DBEAFE]">{org.currentNeedsText}</p>
          </div>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-white/10 pt-3.5">
          <div>
            <dt className="text-xs text-[#93B4D4]">Current need</dt>
            <dd className="mt-0.5 text-[15px] font-semibold text-[#E59F1C]">{org.urgency}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#93B4D4]">Unreserved capacity</dt>
            <dd className="num mt-0.5 text-[15px] font-semibold text-white">{remainingCapacity} estimated servings</dd>
          </div>
        </dl>

        <div className="mt-4 grid grid-cols-2 border-t border-white/10 pt-3.5">
          <div className="border-r border-white/10 pr-4">
            <p className="text-xs text-[#93B4D4]">Claimable shop offers</p>
            <p className="num mt-0.5 text-[20px] font-semibold leading-none text-white">{offerCount}</p>
            <p className="mt-1 text-xs text-[#8FA9C6]">Matches your current eligibility</p>
          </div>
          <div className="pl-4">
            <p className="text-xs text-[#93B4D4]">Accepted</p>
            <p className="num mt-0.5 text-[20px] font-semibold leading-none text-[#E59F1C]">{acceptedCount}</p>
            <p className="mt-1 text-xs text-[#8FA9C6]">Awaiting pickup</p>
          </div>
        </div>

        <div className="mt-4 border-t border-white/10 pt-3">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h3 className="text-xs font-semibold text-white">Food acceptance</h3>
            <span className="ref text-xs text-[#8FA9C6]">
              {acceptedCategories.length} categories · {storageFacilities.length} facilities
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-start gap-2">
              <span className="w-[54px] shrink-0 pt-0.5 text-xs font-medium text-[#93B4D4]">Accepts</span>
              <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                {acceptedCategories.length > 0 ? (
                  acceptedCategories.map((cat: string) => (
                    <span
                      key={cat}
                      className="rounded border border-white/15 bg-white/10 px-1.5 py-0.5 text-xs font-medium leading-tight text-[#DBEAFE]"
                    >
                      {cat}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#8FA9C6]">No categories set</span>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 border-t border-white/10 pt-1.5">
              <span className="w-[54px] shrink-0 pt-0.5 text-xs font-medium text-[#93B4D4]">Storage</span>
              <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                {storageFacilities.length > 0 ? (
                  storageFacilities.map((storage: string) => (
                    <span
                      key={storage}
                      className="rounded border border-white/15 px-1.5 py-0.5 text-xs font-medium leading-tight text-[#DBEAFE]"
                    >
                      {storage}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#8FA9C6]">No facilities set</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <button onClick={onOpenSmartMatch} className="btn-success mt-4 w-full py-2.5 text-[12px]">
          Open SmartMatch
        </button>
        <button onClick={onOpenDiscover} className="min-h-11 mt-2 w-full rounded-xl border border-white/30 px-3 py-2.5 text-sm font-semibold text-white cursor-pointer hover:bg-white/10">Browse all donations</button>
      </section>

      <section className="surface min-w-0 p-3.5">
        <div className="mb-3 flex items-start justify-between gap-3 px-0.5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1E3A5F]">
              <MapPin className="h-3.5 w-3.5 shrink-0" /> Available food near {org.city}
            </h2>
            <p className="mt-0.5 pl-5 text-xs text-[#64748B]">Shop offers within approximately {radiusKm} km</p>
          </div>
          <span className="hidden shrink-0 rounded-full border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#64748B] sm:inline-flex">
            Tap a pin
          </span>
        </div>

        <div className="h-[clamp(240px,42dvh,520px)] w-full min-w-0 overflow-hidden rounded-xl border border-[#E2E8F0] xl:h-[clamp(320px,calc(100dvh-180px),760px)]">
          <MapView
            center={org.lat && org.lng ? [org.lng, org.lat] : getCityCoords(org.city)}
            zoom={12}
            items={claimableDonations
              .map((d) => ({
                id: d.id,
                lng: getCityCoords(d.donorCity)[0],
                lat: getCityCoords(d.donorCity)[1],
                name: d.donorName,
                subtitle: `${d.foodName} • ${d.quantity} ${d.unit} • ${d.storageReq}`,
                type: 'donation' as const,
              }))}
            radiusKm={radiusKm}
            radiusCenter={org.lat && org.lng ? [org.lng, org.lat] : getCityCoords(org.city)}
          />
        </div>
      </section>
    </div>
  );
}
