import { DonationCard } from '../../components/DonationCard';
import type { Donation, User } from '../../types';

interface VolunteerHistoryScreenProps {
  volunteer: User | undefined;
  donations: Donation[];
  onViewDetail: (id: string) => void;
}

export function VolunteerHistoryScreen({
  volunteer,
  donations,
  onViewDetail,
}: VolunteerHistoryScreenProps) {
  const completed = donations.filter(
    (d) => volunteer && d.volunteerId === volunteer.id && d.status === 'Distributed'
  );
  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-[#1E3A5F]">Completed volunteer activities</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {completed.map((d) => (
          <DonationCard
            key={d.id}
            donation={d}
            onClick={() => onViewDetail(d.id)}
            actionLabel="View log"
            onAction={(e) => {
              e.stopPropagation();
              onViewDetail(d.id);
            }}
          />
        ))}
      </div>
      {completed.length === 0 && <p className="surface p-6 text-sm text-[var(--muted)]">No completed pickups yet. Send a delivery photo to add it to your activity history.</p>}
    </div>
  );
}
