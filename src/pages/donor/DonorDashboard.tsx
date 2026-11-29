import React from 'react';
import { ShieldCheck, ChevronRight, Plus, MapPin } from 'lucide-react';
import { MapView, getCityCoords } from '../../components';

interface DonorDashboardProps {
  user: any;
  donations: any[];
  organizations: any[];
  onPostDonation: () => void;
  onOpenImpact: () => void;
}

export function DonorDashboard({
  user,
  donations,
  organizations,
  onPostDonation,
  onOpenImpact,
}: DonorDashboardProps) {
  const activeCount = donations.filter((d) => !['Distributed', 'Cancelled'].includes(d.status)).length;
  const completedCount = donations.filter((d) => d.status === 'Distributed').length;
  const pendingReqCount = donations.filter((d) => ['Available', 'Offered'].includes(d.status)).length;

  const metrics = [
    { label: 'Total posted', value: donations.length, hint: 'Listings created' },
    { label: 'Active', value: activeCount, hint: 'Matching or in transit' },
    { label: 'Completed', value: completedCount, hint: 'Confirmed distributed' },
    { label: 'Awaiting claim', value: pendingReqCount, hint: 'Actionable now' },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-5">
        <section className="rounded-2xl bg-[#1E3A5F] p-5 text-[#F8FAFC] xl:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#DBEAFE]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#E59F1C]" />
              {user.verificationStatus} shop, {user.city}
            </span>
            <button
              onClick={onOpenImpact}
              className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-[#DBEAFE] transition hover:text-white"
            >
              Impact report <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <h1 className="mt-4 text-[26px] font-semibold leading-[1.15] tracking-tight text-white xl:text-[30px]">
            {user.businessName}
          </h1>
          <p className="mt-2 max-w-[38ch] text-[12.5px] leading-relaxed text-[#A9C6E4]">
            “Walang Sobrang Pagkain Kung May Nangangailangan.”
          </p>

          <button
            onClick={onPostDonation}
            className="btn-primary mt-5 w-full py-2.5 text-[13px]"
          >
            <Plus className="h-4 w-4 stroke-[2.4px]" />
            Post surplus food
          </button>
        </section>

        <section className="surface overflow-hidden">
          <div className="grid grid-cols-2">
            {metrics.map((m, i) => (
              <div
                key={m.label}
                className={`p-4 ${i % 2 === 0 ? 'border-r border-[#E2E8F0]' : ''} ${
                  i < 2 ? 'border-b border-[#E2E8F0]' : ''
                }`}
              >
                <p className="text-[11.5px] font-medium text-[#64748B]">{m.label}</p>
                <p className="num mt-1 text-[24px] font-semibold leading-none text-[#1E3A5F]">
                  {m.value}
                </p>
                <p className="mt-1.5 text-[11px] text-[#94A3B8]">{m.hint}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="surface p-3.5">
        <div className="mb-3 flex items-start justify-between gap-3 px-0.5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1E3A5F]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#DC4C3E]" />
              Your pin and nearby organizations
            </h2>
            <p className="mt-0.5 pl-5 text-[11px] text-[#94A3B8]">Organizations within 10 km</p>
          </div>
          <span className="hidden shrink-0 rounded-full border border-[#E2E8F0] px-2.5 py-1 text-[10.5px] font-medium text-[#64748B] sm:inline-flex">
            Tap a pin
          </span>
        </div>

        <div className="h-[55vh] min-h-[360px] max-h-[560px] w-full overflow-hidden rounded-xl border border-[#E2E8F0] xl:h-[72vh] xl:min-h-[520px] xl:max-h-[760px]">
          <MapView
            center={user.lat && user.lng ? [user.lng, user.lat] : getCityCoords(user.city)}
            zoom={12}
            initialPopup={false}
            items={[
              {
                id: user.id,
                lng: user.lng ?? getCityCoords(user.city)[0],
                lat: user.lat ?? getCityCoords(user.city)[1],
                name: user.businessName || user.name,
                subtitle: `${user.city} • ${user.barangay}`,
                type: 'donation' as const,
              },
              ...organizations
                .filter((o) => o.verified && !o.suspended)
                .map((o) => ({
                  id: o.id,
                  lng: o.lng ?? getCityCoords(o.city)[0],
                  lat: o.lat ?? getCityCoords(o.city)[1],
                  name: o.orgName,
                  subtitle: `${o.city} • Serves ${o.peopleServed} • ${o.storageFacilities.join(', ')}`,
                  type: 'organization' as const,
                  urgency: o.urgency,
                })),
            ]}
            radiusKm={10}
            radiusCenter={user.lat && user.lng ? [user.lng, user.lat] : getCityCoords(user.city)}
          />
        </div>
      </section>
    </div>
  );
}
