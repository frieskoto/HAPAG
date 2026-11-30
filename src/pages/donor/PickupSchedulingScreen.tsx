import { useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import { getEligibleVolunteers, toLocalDateTimeInput, validatePickupSchedule } from '../../utils/donationForm';
import type { Donation, User } from '../../types';

interface PickupSchedulingScreenProps {
  donation: Donation | undefined;
  /** The rider the organization assigned; the shop never picks or changes who collects. */
  assignedVolunteer?: User;
  onBack?: () => void;
  onConfirmSchedule: (donationId: string, payload: { date: string; time: string; volunteerId: string; volunteerName: string; instructions: string }) => void;
}

export function PickupSchedulingScreen({ donation, assignedVolunteer, onBack, onConfirmSchedule }: PickupSchedulingScreenProps) {
  // Prefill with the current date and time so the shop only has to accept it.
  const [defaultPickup] = useState(() => toLocalDateTimeInput(new Date(Date.now() + 60_000)));
  const [date, setDate] = useState(defaultPickup.slice(0, 10));
  const [time, setTime] = useState(defaultPickup.slice(11));
  const [instructions, setInstructions] = useState(donation?.instructions || '');
  const [error, setError] = useState('');
  if (!donation) return <p className="text-sm text-slate-600">This donation is unavailable.</p>;

  const volunteerReady = Boolean(assignedVolunteer && getEligibleVolunteers([assignedVolunteer]).length > 0);
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!assignedVolunteer) { setError('Your organization has not assigned a volunteer to this pickup yet.'); return; }
    const result = validatePickupSchedule({ date, time, volunteerId: assignedVolunteer.id }, donation, [assignedVolunteer]);
    if (!result.valid) { setError(result.error || 'Review the pickup details.'); return; }
    onConfirmSchedule(donation.id, {
      date,
      time,
      volunteerId: assignedVolunteer.id,
      volunteerName: assignedVolunteer.name,
      instructions: instructions.trim(),
    });
  };

  return <form onSubmit={handleSubmit} className="single-panel w-full min-w-0 max-w-3xl space-y-5">
    <div className="flex items-start justify-between gap-3">
      <div><h2 className="text-lg font-semibold text-[#1E3A5F]">Schedule food pickup</h2>
        <p className="mt-1 text-sm text-slate-600">{donation.foodName}</p>
        <p className="mt-1 text-xs text-slate-600">{donation.refNumber}, for {donation.matchedOrgName || 'Organization'}</p>
      </div>
      {onBack && <button type="button" onClick={onBack} className="btn-danger px-3 py-2 text-xs">Cancel</button>}
    </div>
    {error && <p role="alert" className="form-error">{error}</p>}
    <div className="surface space-y-4 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="form-label">Pickup date *</span>
          <input required type="date" min={toLocalDateTimeInput(new Date()).slice(0, 10)} className="form-field" value={date} onChange={e => setDate(e.target.value)} />
        </label>
        <label className="block"><span className="form-label">Pickup time *</span>
          <input required type="time" className="form-field" value={time} onChange={e => setTime(e.target.value)} />
        </label>
      </div>
      <p className="text-xs leading-relaxed text-slate-600">Prefilled with the current date and time. Pickup must be in the future and before the collection deadline and food expiry.</p>

      <div className="rounded-[10px] border border-[var(--line)] p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Who will pick up
        </p>
        {assignedVolunteer ? (
          <>
            <p className="mt-1 text-sm font-semibold text-[#1E3A5F]">{assignedVolunteer.name}</p>
            <p className="mt-0.5 text-xs text-slate-600">
              {assignedVolunteer.vehicleType || 'Verified volunteer'} · {volunteerReady ? 'Online, ready for pickup' : 'Offline right now'}
            </p>
          </>
        ) : (
          <p className="mt-1 text-xs leading-relaxed text-[var(--warning)]">
            Waiting for {donation.matchedOrgName || 'the organization'} to assign a verified volunteer. The rider appears here automatically — the shop never assigns who collects.
          </p>
        )}
      </div>

      <label className="block"><span className="form-label">Pickup notes and handling</span>
        <textarea rows={3} className="form-field" value={instructions} onChange={e => setInstructions(e.target.value)} />
      </label>
      <button type="submit" disabled={!volunteerReady} className="btn-success w-full px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50">Accept pickup time</button>
    </div>
  </form>;
}
