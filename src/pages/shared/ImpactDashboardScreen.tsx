import { calculateImpact } from '../../utils/impact';
import type { Donation } from '../../types';

interface ImpactDashboardScreenProps {
  donations: Donation[];
  period: string;
  setPeriod: (period: string) => void;
  isAdmin?: boolean;
}

export function ImpactDashboardScreen({
  donations,
  period,
  setPeriod,
  isAdmin = false,
}: ImpactDashboardScreenProps) {
  const impact = calculateImpact(donations, period);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-[#1E3A5F]">
          {isAdmin ? 'Platform impact' : 'Community impact'}
        </h2>
        <p className="text-xs text-slate-500">Completed distributions in the selected period. Servings and food value are estimates.</p>
      </div>

      <div className="grid grid-cols-4 gap-1 bg-[#F8FAFC] p-1 rounded-xl max-w-md">
        {['Daily', 'Weekly', 'Monthly', 'Yearly'].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`min-h-11 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              period === p ? 'bg-[#1E3A5F] text-white ' : 'text-slate-600'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="surface p-3.5">
          <span className="text-xs text-slate-500 font-semibold">Completed donations</span>
          <p className="text-2xl font-bold text-[#1E3A5F] mt-0.5">{impact.completed}</p>
        </div>
        <div className="surface p-3.5">
          <span className="text-xs text-slate-500 font-semibold">Est. servings reached</span>
          <p className="text-2xl font-bold text-[var(--terracotta)] mt-0.5">{impact.servings.toLocaleString()}</p>
        </div>
        <div className="surface p-3.5">
          <span className="text-xs text-slate-500 font-semibold">Organizations helped</span>
          <p className="text-2xl font-bold text-[#3B6EA5] mt-0.5">{impact.organizations}</p>
        </div>
        <div className="surface p-3.5">
          <span className="text-xs text-slate-500 font-semibold">Est. food value saved</span>
          <p className="text-xl font-bold text-[#1E3A5F] mt-0.5">₱{impact.valuePhp.toLocaleString()}</p>
        </div>
      </div>

      <div className="surface p-4 space-y-2.5">
        <h3 className="text-xs font-semibold text-[#1E3A5F]">Completed donations by category ({period})</h3>
        {impact.completed === 0 && <p className="text-sm text-slate-600">No completed distributions recorded in this period.</p>}
        {impact.categories.map((bar) => (
          <div key={bar.label}>
            <div className="flex justify-between text-xs font-bold mb-1">
              <span>{bar.label}</span>
              <span>{bar.percent}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#F8FAFC] rounded-full overflow-hidden">
              <div className="h-full bg-[#3B6EA5] rounded-full" style={{ width: `${bar.percent}%` }} />
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-600 leading-relaxed">Reporting periods use Philippine time. Weekly covers the last seven calendar days. {impact.listingDateFallbacks > 0 && `${impact.listingDateFallbacks} completed records use the listing date because no fully dated distribution event is available. `}{impact.excludedUndated > 0 && `${impact.excludedUndated} completed records with unknown dates are excluded.`}</p>

      <div className="p-3 rounded-[14px] bg-[#DBEAFE]/60 border border-[#BFDBFE] text-xs text-[#1E3A5F] leading-relaxed">
        <strong>How estimates work:</strong> Servings are the estimates entered by Shops for completed donations. Food value uses the recorded estimate where available; new posts have no value estimate by default. These figures are not independently verified.
      </div>
    </div>
  );
}
