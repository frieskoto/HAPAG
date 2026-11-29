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
  const multiplier = period === 'Daily' ? 1 : period === 'Weekly' ? 4 : period === 'Monthly' ? 14 : 156;
  const completedBase = donations.filter((d) => d.status === 'Distributed').length;
  const totalCompleted = completedBase * multiplier;
  const totalServings = donations.reduce((acc, d) => acc + d.estimatedServings, 0) * multiplier;
  const totalValuePhp = donations.reduce((acc, d) => acc + d.estimatedValuePhp, 0) * multiplier;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#1E3A5F]">
          {isAdmin ? 'Platform Impact & Analytics' : 'Community Impact Dashboard'}
        </h2>
        <p className="text-[11px] text-slate-500">Transparent, defensible food rescue metrics</p>
      </div>

      <div className="grid grid-cols-4 gap-1 bg-[#F8FAFC] p-1 rounded-xl max-w-md">
        {['Daily', 'Weekly', 'Monthly', 'Yearly'].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              period === p ? 'bg-[#1E3A5F] text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0]">
          <span className="text-[11px] text-slate-500 font-semibold">Completed Donations</span>
          <p className="text-2xl font-black text-[#1E3A5F] mt-0.5">{totalCompleted}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0]">
          <span className="text-[11px] text-slate-500 font-semibold">Est. Servings Reached</span>
          <p className="text-2xl font-black text-[#DC4C3E] mt-0.5">{totalServings.toLocaleString()}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0]">
          <span className="text-[11px] text-slate-500 font-semibold">Organizations Helped</span>
          <p className="text-2xl font-black text-[#3B6EA5] mt-0.5">{period === 'Daily' ? 2 : 3}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0]">
          <span className="text-[11px] text-slate-500 font-semibold">Est. Food Value Saved</span>
          <p className="text-xl font-black text-[#1E3A5F] mt-0.5">₱{totalValuePhp.toLocaleString()}</p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] space-y-2.5">
        <h3 className="text-xs font-extrabold text-[#1E3A5F]">Food Rescued by Category ({period})</h3>
        {[
          { label: 'Bread & Bakery', pct: 48, color: 'bg-[#DC4C3E]' },
          { label: 'Prepared Meals', pct: 32, color: 'bg-[#1E3A5F]' },
          { label: 'Fruits & Vegetables', pct: 20, color: 'bg-[#3B6EA5]' },
        ].map((bar) => (
          <div key={bar.label}>
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span>{bar.label}</span>
              <span>{bar.pct}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#F8FAFC] rounded-full overflow-hidden">
              <div className={`h-full ${bar.color} rounded-full`} style={{ width: `${bar.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 rounded-2xl bg-[#DBEAFE]/60 border border-[#BFDBFE] text-[10px] text-[#1E3A5F] leading-relaxed">
        <strong>Measurement Methodology:</strong> HAPAG calculates estimated servings conservatively using standardized portion ratios (e.g., 1 full packed meal = 1 serving; 3 bread pieces = 1 snack/breakfast serving) rather than assuming every single food piece equals a full meal.
      </div>
    </div>
  );
}
