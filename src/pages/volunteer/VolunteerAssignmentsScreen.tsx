import { StatusBadge } from '../../components/StatusBadge';
import type { Donation, User } from '../../types';

interface VolunteerAssignmentsScreenProps {
  volunteer: User | undefined;
  donations: Donation[];
  onAcceptTask: (id: string) => void;
  onAdvanceStatus: (id: string, nextStatus: Donation['status'], note: string) => void;
  onViewDetail: (id: string) => void;
}

export function VolunteerAssignmentsScreen({
  volunteer,
  donations,
  onAcceptTask,
  onAdvanceStatus,
  onViewDetail,
}: VolunteerAssignmentsScreenProps) {
  const relevant = donations.filter(
    (d) =>
      (volunteer && d.volunteerId === volunteer.id) ||
      (['Accepted', 'Available'].includes(d.status) && !d.volunteerId)
  );

  return (
    <div className="space-y-3.5">
      <h2 className="text-lg font-extrabold text-[#1E3A5F]">Pickup Assignments</h2>
      <p className="text-[11px] text-slate-500">
        Exact street addresses are revealed only after accepting an assignment to protect privacy.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {relevant.map((d) => {
          const isMine = volunteer ? d.volunteerId === volunteer.id : false;
          return (
            <div key={d.id} className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold text-slate-400">{d.refNumber}</span>
                  <h3 className="text-sm font-extrabold text-[#1E3A5F]">{d.foodName}</h3>
                  <p className="text-xs text-slate-600">
                    {isMine ? d.exactPickupAddress : d.approxLocation} → {d.matchedOrgName || 'Matched Kitchen'}
                  </p>
                </div>
                <StatusBadge status={d.status} />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onViewDetail(d.id)}
                  className="flex-1 py-2 rounded-xl bg-[#F8FAFC] text-[#1E3A5F] text-xs font-bold cursor-pointer"
                >
                  Details
                </button>
                {!isMine ? (
                  <button
                    onClick={() => onAcceptTask(d.id)}
                    className="flex-1 py-2 rounded-xl bg-[#DC4C3E] text-white text-xs font-bold cursor-pointer"
                  >
                    Accept Task
                  </button>
                ) : d.status === 'Scheduled for Pickup' ? (
                  <button
                    onClick={() =>
                      onAdvanceStatus(
                        d.id,
                        'Distributed',
                        `Collected from the shop and handed over to ${d.matchedOrgName || 'the organization'}.`
                      )
                    }
                    className="flex-1 py-2 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold cursor-pointer"
                  >
                    Confirm Handover
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
