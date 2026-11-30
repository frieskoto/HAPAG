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
      <h2 className="text-lg font-semibold text-[#1E3A5F]">Donations & safety monitoring</h2>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-slate-500">
          Reported issues ({issues.length})
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {issues.map((iss) => (
            <div key={iss.id} className="surface p-3.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--terracotta)]">
                  {iss.refNumber} • {iss.date}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    iss.status === 'Open' ? 'bg-[var(--warning-soft)] text-[var(--warning)]' : 'bg-[#DBEAFE] text-[#1E3A5F]'
                  }`}
                >
                  {iss.status}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#1E3A5F]">{iss.subject}</p>
              <p className="text-xs text-slate-600">{iss.notes}</p>
              {iss.status === 'Open' && (
                <button
                  onClick={() => onResolveIssue(iss.id)}
                  className="btn-success mt-1 px-3 py-1.5 text-xs"
                >
                  Mark issue resolved
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-slate-500">
          All donations ({donations.length})
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {donations.map((d) => (
            <DonationCard
              key={d.id}
              donation={d}
              onClick={() => onViewDonation(d.id)}
              actionLabel="Audit log"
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
