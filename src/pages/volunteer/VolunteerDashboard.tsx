import { Truck, ChevronRight, MapPin } from 'lucide-react';
import { MapView, getCityCoords } from '../../components';

interface VolunteerDashboardProps {
  volunteer: any;
  donations: any[];
  users: any[];
  onToggleAvailability: () => void;
  onOpenAssignments: () => void;
}

export function VolunteerDashboard({
  volunteer,
  donations,
  users,
  onToggleAvailability,
  onOpenAssignments,
}: VolunteerDashboardProps) {
  const availableTasks = donations.filter((d) => d.status === 'Accepted' && !d.volunteerId).length;
  const activeTasks = donations.filter(
    (d) => d.volunteerId === volunteer.id && d.status !== 'Distributed'
  ).length;

  const activeDeliveries = donations.filter(
    (d) => d.volunteerId === volunteer.id && d.status !== 'Distributed'
  );
  const openPickups = donations.filter((d) => d.status === 'Accepted' && !d.volunteerId);

  const mapCenter: [number, number] =
    volunteer.lat && volunteer.lng
      ? [volunteer.lng, volunteer.lat]
      : getCityCoords(volunteer.city.split(' / ')[0]);

  const metrics = [
    { label: 'Completed', value: volunteer.completedDeliveries, hint: 'Deliveries finished' },
    { label: 'Rating', value: `${volunteer.rating}`, hint: 'From recipients' },
    { label: 'Open tasks', value: availableTasks, hint: 'Unclaimed pickups' },
    { label: 'Active', value: activeTasks, hint: 'On your route' },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-4">
        <section className="rounded-2xl bg-[#1E3A5F] p-5 text-[#F8FAFC] xl:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#DBEAFE]">
              <Truck className="h-3 w-3" />
              {volunteer.verificationStatus} rider
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                volunteer.available
                  ? 'bg-[#EFF6FF] text-[#1E3A5F]'
                  : 'bg-white/10 text-[#A9C6E4]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  volunteer.available ? 'bg-[#3B6EA5]' : 'bg-[#93B4D4]'
                }`}
                aria-hidden="true"
              />
              {volunteer.available ? 'Online' : 'Offline'}
            </span>
          </div>

          <h1 className="mt-4 text-[24px] font-semibold leading-tight tracking-tight text-white xl:text-[28px]">
            {volunteer.name}
          </h1>
          <p className="mt-1.5 text-[12px] text-[#A9C6E4]">
            {volunteer.vehicleType}, carries up to {volunteer.maxCarryCapacity}
          </p>

          <button
            onClick={onToggleAvailability}
            className={`mt-5 w-full rounded-[10px] py-2.5 text-[13px] font-semibold transition ${
              volunteer.available
                ? 'border border-white/25 text-white hover:bg-white/10'
                : 'bg-[#E59F1C] text-[#5C4207] hover:bg-[#F0B23F]'
            }`}
          >
            {volunteer.available ? 'Go offline' : 'Go online for pickups'}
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
                <p className="num mt-1 text-[24px] font-semibold leading-none text-[#1E3A5F]">{m.value}</p>
                <p className="mt-1.5 text-[11px] text-[#94A3B8]">{m.hint}</p>
              </div>
            ))}
          </div>
        </section>

        {availableTasks > 0 && (
          <div className="surface p-4">
            <h3 className="text-[12.5px] font-semibold text-[#1E3A5F]">Pickups waiting near you</h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#64748B]">
              {availableTasks} donation{availableTasks !== 1 ? 's' : ''} ready for a rider in your area.
            </p>
            <button onClick={onOpenAssignments} className="btn-primary mt-3 w-full py-2 text-[12px]">
              Browse pickups
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

      </div>

      <section className="surface p-3.5">
        <div className="mb-3 flex items-start justify-between gap-3 px-0.5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1E3A5F]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#DC4C3E]" />
              Pickup and delivery map
            </h2>
            <p className="mt-0.5 pl-5 text-[11px] text-[#94A3B8]">
              {activeTasks} active, {availableTasks} available within 10 km
            </p>
          </div>
          <span className="hidden shrink-0 rounded-full border border-[#E2E8F0] px-2.5 py-1 text-[10.5px] font-medium text-[#64748B] sm:inline-flex">
            Tap a pin
          </span>
        </div>

        <div className="h-[55vh] min-h-[360px] max-h-[560px] w-full overflow-hidden rounded-xl border border-[#E2E8F0] xl:h-[72vh] xl:min-h-[520px] xl:max-h-[760px]">
          <MapView
            center={mapCenter}
            zoom={12}
            items={[
              ...activeDeliveries.flatMap((d) => [
                {
                  id: `${d.id}-pickup`,
                  lng: d.lng ?? getCityCoords(d.donorCity)[0],
                  lat: d.lat ?? getCityCoords(d.donorCity)[1],
                  name: `Pickup: ${d.donorName}`,
                  subtitle: `${d.foodName} • ${d.pickupWindow}`,
                  type: 'donation' as const,
                },
                {
                  id: `${d.id}-delivery`,
                  lng: d.matchedOrgId
                    ? (users.find((u) => u.id === d.matchedOrgId)?.lng ?? getCityCoords(d.matchedOrgName)[0])
                    : getCityCoords(d.donorCity)[0],
                  lat: d.matchedOrgId
                    ? (users.find((u) => u.id === d.matchedOrgId)?.lat ?? getCityCoords(d.matchedOrgName)[1])
                    : getCityCoords(d.donorCity)[1],
                  name: `Deliver: ${d.matchedOrgName}`,
                  subtitle: `${d.matchedOrgName} • ${d.scheduledTime}`,
                  type: 'organization' as const,
                },
              ]),
              ...openPickups.map((d) => ({
                id: d.id,
                lng: d.lng ?? getCityCoords(d.donorCity)[0],
                lat: d.lat ?? getCityCoords(d.donorCity)[1],
                name: `Available: ${d.donorName}`,
                subtitle: `${d.foodName} • ${d.quantity} ${d.unit} → ${d.matchedOrgName}`,
                type: 'donation' as const,
              })),
            ]}
            radiusKm={10}
            radiusCenter={mapCenter}
          />
        </div>
      </section>
    </div>
  );
}
