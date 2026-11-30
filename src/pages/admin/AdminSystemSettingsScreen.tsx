import { validateRadiusSteps } from '../../utils/account';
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
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="single-panel space-y-4 max-w-3xl">
      <h2 className="text-lg font-semibold text-[#1E3A5F]">Platform settings</h2>
      <div className="surface p-4 space-y-3">
        <h3 className="text-xs font-semibold text-[#1E3A5F]">SmartMatch search distances (km)</h3>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="radius-1" className="form-label">Distance 1 (km)</label>
            <input
              type="number"
              id="radius-1"
              min="0.1"
              step="any"
              aria-invalid={Boolean(error)}
              value={r1}
              onChange={(e) => setR1(Number(e.target.value))}
              className="form-field"
            />
          </div>
          <div>
            <label htmlFor="radius-2" className="form-label">Distance 2 (km)</label>
            <input
              type="number"
              id="radius-2"
              min="0.1"
              step="any"
              aria-invalid={Boolean(error)}
              value={r2}
              onChange={(e) => setR2(Number(e.target.value))}
              className="form-field"
            />
          </div>
          <div>
            <label htmlFor="radius-3" className="form-label">Distance 3 (km)</label>
            <input
              type="number"
              id="radius-3"
              min="0.1"
              step="any"
              aria-invalid={Boolean(error)}
              value={r3}
              onChange={(e) => setR3(Number(e.target.value))}
              className="form-field"
            />
          </div>
        </div>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button
          onClick={() => {
            const validationError = validateRadiusSteps([r1, r2, r3]);
            setError(validationError);
            if (validationError) return;
            setRadiusSteps([r1, r2, r3]);
            showToast('SmartMatch radius expansion rules updated!', 'success');
          }}
          className="btn-success w-full py-3 text-xs"
        >
          Save settings
        </button>
      </div>
    </div>
  );
}
