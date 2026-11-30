import { Truck, ChevronRight, MapPin } from 'lucide-react';
import { MapView, getCityCoords } from '../../components';
import { getVolunteerTaskError } from '../../utils/donationForm';
import { getVolunteerStats } from '../../utils/volunteerStats';
import { formatDateTime } from '../../utils/dateTime';

interface VolunteerDashboardProps {
  volunteer: any;
  donations: any[];
  users: any[];
  tasks: any[];
  onToggleAvailability: () => void;
  onOpenAssignments: () => void;
}

export function VolunteerDashboard({
  volunteer,
  donations,
  users,
  tasks,
  onToggleAvailability,
  onOpenAssignments,
}: VolunteerDashboardProps) {
  const activeDeliveries = donations.filter(
    (d) => d.volunteerId === volunteer.id && ['Accepted', 'Scheduled for Pickup'].includes(d.status)
  );
  const stats = getVolunteerStats(volunteer, donations, tasks);
  const openPickups = donations.filter((d) => !getVolunteerTaskError(d, volunteer));
  const availableTasks = stats.openPickups;
  const activeTasks = stats.active;
  const accountEligible = volunteer.role === 'volunteer' && volunteer.verified && volunteer.verificationStatus === 'Verified' && !volunteer.suspended;

  const mapCenter: [number, number] =
    volunteer.lat && volunteer.lng
      ? [volunteer.lng, volunteer.lat]
      : getCityCoords(volunteer.city.split(' / ')[0]);

  const metrics = [
    { label: 'Completed', value: stats.completed, hint: 'Deliveries finished' },
    { label: 'Awaiting sign-off', value: stats.awaitingSignOff, hint: 'Photos under review' },
    { label: 'Open tasks', value: availableTasks, hint: 'Eligible pickups' },
    { label: 'Active', value: activeTasks, hint: 'On your route' },
  ];

  return (
    <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="min-w-0 space-y-4">
        <section className="rounded-[14px] bg-[#1E3A5F] p-5 text-[#F8FAFC] xl:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-[#DBEAFE]">
              <Truck className="h-3 w-3" />
              {volunteer.verificationStatus} rider
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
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

          <h1 className="mt-4 break-words text-[24px] font-semibold leading-tight tracking-tight text-white xl:text-[28px]">
            {volunteer.name}
          </h1>
          <p className="mt-1.5 text-[12px] text-[#A9C6E4]">
            {volunteer.vehicleType}, carries up to {volunteer.maxCarryCapacity}
          </p>

          <button
            onClick={onToggleAvailability}
            disabled={!accountEligible}
            className={`min-h-11 mt-5 w-full rounded-[10px] py-2.5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              volunteer.available
                ? 'border border-white/25 text-white hover:bg-white/10'
                : 'bg-[#E59F1C] text-[#5C4207] hover:bg-[#F0B23F]'
            }`}
          >
            {volunteer.available ? 'Go offline' : 'Go online for pickups'}
          </button>
          {!accountEligible && <p className="mt-2 text-xs text-[#DBEAFE]">A verified, active Volunteer account is required to go online.</p>}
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
                <p className="text-xs font-medium text-[#64748B]">{m.label}</p>
                <p className="num mt-1 text-xl font-semibold leading-none sm:text-[24px] text-[#1E3A5F]">{m.value}</p>
                <p className="mt-1.5 text-xs text-[#64748B]">{m.hint}</p>
              </div>
            ))}
          </div>
        </section>

        {availableTasks > 0 && (
          <div className="surface p-4">
            <h3 className="text-[12.5px] font-semibold text-[#1E3A5F]">Pickups ready to accept</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              {availableTasks} donation{availableTasks !== 1 ? 's' : ''} ready for you to collect safely.
            </p>
            <button onClick={onOpenAssignments} className="btn-success mt-3 w-full py-2 text-[12px]">
              Browse pickups
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

      </div>

      <section className="surface min-w-0 p-3.5">
        <div className="mb-3 flex items-start justify-between gap-3 px-0.5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1E3A5F]">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              Pickup and delivery map
            </h2>
            <p className="mt-0.5 pl-5 text-xs text-[#64748B]">
              {activeTasks} active, {availableTasks} eligible pickups
            </p>
          </div>
          <span className="hidden shrink-0 rounded-full border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#64748B] sm:inline-flex">
            Tap a pin
          </span>
        </div>

        <div className="h-[clamp(240px,42dvh,520px)] w-full min-w-0 overflow-hidden rounded-xl border border-[#E2E8F0] xl:h-[clamp(320px,calc(100dvh-180px),760px)]">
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
                  subtitle: `${d.foodName}, collect by ${formatDateTime(d.collectionDeadline)}`,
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
                  subtitle: `${d.matchedOrgName}, ${formatDateTime(d.scheduledTime)}`,
                  type: 'organization' as const,
                },
              ]),
              ...openPickups.map((d) => ({
                id: d.id,
                lng: d.lng ?? getCityCoords(d.donorCity)[0],
                lat: d.lat ?? getCityCoords(d.donorCity)[1],
                name: `Available: ${d.donorName}`,
                subtitle: `${d.foodName}, ${d.quantity} ${d.unit}, for ${d.matchedOrgName}`,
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
