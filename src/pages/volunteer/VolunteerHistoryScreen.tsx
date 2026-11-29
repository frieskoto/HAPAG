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
    <div className="space-y-3.5">
      <h2 className="text-lg font-extrabold text-[#1E3A5F]">Completed Volunteer Activities</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {completed.map((d) => (
          <DonationCard
            key={d.id}
            donation={d}
            onClick={() => onViewDetail(d.id)}
            actionLabel="View Log"
            onAction={(e) => {
              e.stopPropagation();
              onViewDetail(d.id);
            }}
          />
        ))}
      </div>
    </div>
  );
}
