import { useState, type Dispatch, type SetStateAction } from 'react';

interface AdminSystemSettingsScreenProps {
  radiusSteps: number[];
  setRadiusSteps: Dispatch<SetStateAction<number[]>>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function AdminSystemSettingsScreen({
  radiusSteps,
  setRadiusSteps,
  showToast,
}: AdminSystemSettingsScreenProps) {
  const [r1, setR1] = useState(radiusSteps[0] ?? 3);
  const [r2, setR2] = useState(radiusSteps[1] ?? 5);
  const [r3, setR3] = useState(radiusSteps[2] ?? 10);

  return (
    <div className="space-y-4 max-w-xl">
      <h2 className="text-lg font-extrabold text-[#1E3A5F]">Platform & SmartMatch Settings</h2>
      <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] space-y-3">
        <h3 className="text-xs font-extrabold text-[#1E3A5F]">Smart Radius Expansion Thresholds (km)</h3>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[10px] font-bold text-slate-500">Tier 1 (km)</label>
            <input
              type="number"
              value={r1}
              onChange={(e) => setR1(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs font-bold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-500">Tier 2 (km)</label>
            <input
              type="number"
              value={r2}
              onChange={(e) => setR2(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs font-bold"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-500">Tier 3 (km)</label>
            <input
              type="number"
              value={r3}
              onChange={(e) => setR3(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs font-bold"
            />
          </div>
        </div>
        <button
          onClick={() => {
            setRadiusSteps([r1, r2, r3]);
            showToast('SmartMatch radius expansion rules updated!', 'success');
          }}
          className="w-full py-3 rounded-2xl bg-[#1E3A5F] text-white font-bold text-xs cursor-pointer"
        >
          Save Configuration
        </button>
      </div>
    </div>
  );
}
