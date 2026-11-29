import { DonationCard } from '../../components/DonationCard';
import type { Donation, Issue } from '../../types';

interface AdminDonationsIssuesScreenProps {
  donations: Donation[];
  issues: Issue[];
  onViewDonation: (id: string) => void;
  onResolveIssue: (issueId: string) => void;
}

export function AdminDonationsIssuesScreen({
  donations,
  issues,
  onViewDonation,
  onResolveIssue,
}: AdminDonationsIssuesScreenProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-[#1E3A5F]">Donations & Safety Monitoring</h2>

      <div className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Reported Issues ({issues.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {issues.map((iss) => (
            <div key={iss.id} className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#DC4C3E]">
                  {iss.refNumber} • {iss.date}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    iss.status === 'Open' ? 'bg-[#FEE2E2] text-[#A8372B]' : 'bg-[#DBEAFE] text-[#1E3A5F]'
                  }`}
                >
                  {iss.status}
                </span>
              </div>
              <p className="text-xs font-extrabold text-[#1E3A5F]">{iss.subject}</p>
              <p className="text-[11px] text-slate-600">{iss.notes}</p>
              {iss.status === 'Open' && (
                <button
                  onClick={() => onResolveIssue(iss.id)}
                  className="mt-1 px-3 py-1.5 rounded-xl bg-[#1E3A5F] text-white text-[11px] font-bold cursor-pointer"
                >
                  Mark Issue Resolved
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          All Platform Donations ({donations.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {donations.map((d) => (
            <DonationCard
              key={d.id}
              donation={d}
              onClick={() => onViewDonation(d.id)}
              actionLabel="Audit Log"
              onAction={(e) => {
                e.stopPropagation();
                onViewDonation(d.id);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
