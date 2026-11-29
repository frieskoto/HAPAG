import { AlertTriangle, Users, Package, TrendingUp, ChevronRight, MapPin } from 'lucide-react';
import { MapView, getCityCoords } from '../../components';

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
  const activeDonations = donations.filter((d) => !['Distributed', 'Cancelled'].includes(d.status)).length;
  const openIssues = issues.filter((i) => i.status === 'Open').length;

  const metrics = [
    { label: 'Accounts', value: users.length, hint: 'All roles' },
    { label: 'Verified', value: verifiedUsers, hint: 'Documents checked' },
    { label: 'Active donations', value: activeDonations, hint: 'In the system' },
    { label: 'Open issues', value: openIssues, hint: 'Food safety' },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-4">
        <section className="rounded-2xl bg-[#1E3A5F] p-5 text-[#F8FAFC] xl:p-6">
          <p className="text-[11px] font-medium text-[#93B4D4]">HAPAG operations</p>
          <h1 className="mt-1.5 text-[24px] font-semibold leading-tight tracking-tight text-white xl:text-[28px]">
            Admin home
          </h1>
          <p className="mt-1.5 max-w-[42ch] text-[12px] leading-relaxed text-[#A9C6E4]">
            Verification queue, food-safety issues and every live donation in one place.
          </p>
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

        {pendingVerifications > 0 && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-[#FDEBC8] bg-[#FFFBEB] p-3.5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A8372B]" />
              <div>
                <h3 className="text-[12.5px] font-semibold text-[#6E4E0C]">
                  {pendingVerifications} account{pendingVerifications !== 1 ? 's' : ''} awaiting verification
                </h3>
                <p className="mt-0.5 text-[11.5px] leading-snug text-[#8A5A0A]">
                  Shop and organization documents need a decision.
                </p>
              </div>
            </div>
            <button
              onClick={onGoToUsers}
              className="shrink-0 cursor-pointer rounded-md bg-[#A8372B] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#5C2B26]"
            >
              Review
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button onClick={onGoToUsers} className="surface cursor-pointer p-3.5 text-left transition hover:border-[#CBD5E1]">
            <span className="flex items-center gap-2 text-[12px] font-semibold text-[#1E3A5F]">
              <Users className="h-4 w-4 text-[#3B6EA5]" /> Verification
            </span>
            <span className="mt-1 block text-[11px] text-[#94A3B8]">Approve or reject accounts</span>
          </button>
          <button onClick={onGoToDonations} className="surface cursor-pointer p-3.5 text-left transition hover:border-[#CBD5E1]">
            <span className="flex items-center gap-2 text-[12px] font-semibold text-[#1E3A5F]">
              <Package className="h-4 w-4 text-[#DC4C3E]" /> Donations
            </span>
            <span className="mt-1 block text-[11px] text-[#94A3B8]">Follow live flows and issues</span>
          </button>
        </div>

        <button
          onClick={onGoToReports}
          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#EFF6FF] bg-[#EFF6FF] p-3.5 text-left transition hover:border-[#A9C6E4]"
        >
          <span className="flex items-center gap-2.5">
            <TrendingUp className="h-4 w-4 text-[#1E3A5F]" />
            <span>
              <span className="block text-[12px] font-semibold text-[#1E3A5F]">Impact analytics</span>
              <span className="block text-[11px] text-[#2A4A6E]">Servings, families and monthly trend</span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#1E3A5F]" />
        </button>

        <div className="surface p-4">
          <h3 className="mb-2.5 text-[12px] font-semibold text-[#1E3A5F]">System status</h3>
          <dl className="divide-y divide-[#E2E8F0] text-[11.5px]">
            {[
              ['Database', 'Operational'],
              ['SmartMatch engine', 'Active'],
              ['Notifications queue', 'Running'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between py-1.5 first:pt-0 last:pb-0">
                <dt className="text-[#64748B]">{label}</dt>
                <dd className="flex items-center gap-1.5 font-medium text-[#1E3A5F]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3B6EA5]" aria-hidden="true" />
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section className="surface p-3.5">
        <div className="mb-3 flex items-start justify-between gap-3 px-0.5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1E3A5F]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#DC4C3E]" />
              Platform activity
            </h2>
            <p className="mt-0.5 pl-5 text-[11px] text-[#94A3B8]">
              Live donations and verified organizations
            </p>
          </div>
          <span className="hidden shrink-0 rounded-full border border-[#E2E8F0] px-2.5 py-1 text-[10.5px] font-medium text-[#64748B] sm:inline-flex">
            Tap a pin
          </span>
        </div>

        <div className="h-[55vh] min-h-[360px] max-h-[560px] w-full overflow-hidden rounded-xl border border-[#E2E8F0] xl:h-[72vh] xl:min-h-[520px] xl:max-h-[760px]">
          <MapView
            center={[121.0244, 14.5995]}
            zoom={11}
            items={[
              ...donations
                .filter((d) => !['Distributed', 'Cancelled'].includes(d.status))
                .map((d) => ({
                  id: d.id,
                  lng: d.lng ?? getCityCoords(d.donorCity)[0],
                  lat: d.lat ?? getCityCoords(d.donorCity)[1],
                  name: `${d.donorName}: ${d.foodName}`,
                  subtitle: `${d.quantity} ${d.unit} • ${d.status} • ${d.storageReq}`,
                  type: 'donation' as const,
                })),
              ...users
                .filter((u) => u.role === 'organization' && u.verified && !u.suspended)
                .map((o) => ({
                  id: o.id,
                  lng: o.lng ?? getCityCoords(o.city)[0],
                  lat: o.lat ?? getCityCoords(o.city)[1],
                  name: o.orgName,
                  subtitle: `${o.city} • Serves ${o.peopleServed} • ${o.urgency} need`,
                  type: 'organization' as const,
                  urgency: o.urgency,
                })),
              ...users
                .filter((u) => u.role === 'volunteer' && u.verified && u.available)
                .map((v) => ({
                  id: v.id,
                  lng: v.lng ?? getCityCoords(v.city.split(' / ')[0])[0],
                  lat: v.lat ?? getCityCoords(v.city.split(' / ')[0])[1],
                  name: `${v.name} (Volunteer)`,
                  subtitle: `${v.vehicleType} • ${v.rating}★`,
                  type: 'volunteer' as const,
                })),
            ]}
          />
        </div>
      </section>
    </div>
  );
}
