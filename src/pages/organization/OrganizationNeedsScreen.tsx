import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { User } from '../../types';
import { FOOD_CATEGORIES, STORAGE_TYPES } from '../../data/constants';

export interface OrganizationNeedsUpdates {
  peopleServed: number;
  maxCapacity: number;
  currentLoad: number;
  hasTransport: boolean;
  urgency: string;
  currentNeedsText: string;
  acceptedCategories: string[];
  storageFacilities: string[];
}

interface OrganizationNeedsScreenProps {
  org: User | undefined;
  onBack?: () => void;
  onSave: (updates: OrganizationNeedsUpdates) => void;
}
const URGENCY_OPTIONS = ['Low', 'Moderate', 'Urgent'];

export function getOrganizationNeedsError(updates: OrganizationNeedsUpdates): string | null {
  if (!Number.isInteger(updates.peopleServed) || updates.peopleServed < 0) return 'Enter a whole number of beneficiaries, zero or more.';
  if (!Number.isFinite(updates.maxCapacity) || updates.maxCapacity <= 0) return 'Enter a storage capacity greater than zero.';
  if (!Number.isFinite(updates.currentLoad) || updates.currentLoad < 0 || updates.currentLoad > updates.maxCapacity) return 'Current inventory must be between zero and your storage capacity.';
  if (!URGENCY_OPTIONS.includes(updates.urgency)) return 'Choose a food-need urgency.';
  if (!updates.acceptedCategories.length || updates.acceptedCategories.some((category) => !FOOD_CATEGORIES.includes(category))) return 'Choose at least one accepted food category.';
  if (!updates.storageFacilities.length || updates.storageFacilities.some((facility) => !STORAGE_TYPES.some((option) => option.id === facility))) return 'Choose at least one storage facility.';
  return null;
}

export function OrganizationNeedsScreen({ org, onSave }: OrganizationNeedsScreenProps) {
  const [peopleServed, setPeopleServed] = useState(String(org?.peopleServed ?? 150));
  const [maxCapacity, setMaxCapacity] = useState(String(org?.maxCapacity ?? 250));
  const [currentLoad, setCurrentLoad] = useState(String(org?.currentLoad ?? 0));
  const [hasTransport, setHasTransport] = useState(org?.hasTransport ?? false);
  const [urgency, setUrgency] = useState(org?.urgency ?? 'Moderate');
  const [needsText, setNeedsText] = useState((org as (User & { currentNeedsText?: string }) | undefined)?.currentNeedsText ?? '');
  const [acceptedCategories, setAcceptedCategories] = useState<string[]>(org?.acceptedCategories ?? []);
  const [storageFacilities, setStorageFacilities] = useState<string[]>(org?.storageFacilities ?? []);
  const [error, setError] = useState<string | null>(null);
  const toggleValue = (list: string[], value: string) => list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const updates: OrganizationNeedsUpdates = {
      peopleServed: peopleServed.trim() ? Number(peopleServed) : Number.NaN,
      maxCapacity: maxCapacity.trim() ? Number(maxCapacity) : Number.NaN,
      currentLoad: currentLoad.trim() ? Number(currentLoad) : Number.NaN,
      hasTransport, urgency, currentNeedsText: needsText.trim(), acceptedCategories, storageFacilities,
    };
    const validationError = getOrganizationNeedsError(updates);
    setError(validationError);
    if (!validationError) onSave(updates);
  };

  return (
    <form onSubmit={save} noValidate className="single-panel w-full min-w-0 max-w-3xl space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-[#1E3A5F]">Update needs and capacity</h2>
        <p className="mt-1 text-sm text-slate-600">These values control which offers {org?.orgName ?? 'your organization'} can claim.</p>
      </div>
      <section className="surface p-4 space-y-4">
        <h3 className="text-sm font-semibold">Daily needs and capacity</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="org-people-served" className="form-label">Beneficiaries served daily</label>
            <input id="org-people-served" type="number" min={0} step={1} value={peopleServed} onChange={(event) => setPeopleServed(event.target.value)} className="form-field" />
          </div>
          <div>
            <label htmlFor="org-max-capacity" className="form-label">Maximum capacity (estimated servings)</label>
            <input id="org-max-capacity" type="number" min={1} value={maxCapacity} onChange={(event) => setMaxCapacity(event.target.value)} className="form-field" />
          </div>
          <div>
            <label htmlFor="org-current-load" className="form-label">Current inventory (estimated servings)</label>
            <input id="org-current-load" type="number" min={0} value={currentLoad} onChange={(event) => setCurrentLoad(event.target.value)} className="form-field" aria-describedby="org-capacity-help" />
          </div>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" checked={hasTransport} onChange={(event) => setHasTransport(event.target.checked)} className="h-5 w-5 accent-[#1E3A5F]" />
            We have transport for collection
          </label>
        </div>
        <p id="org-capacity-help" className="text-xs leading-relaxed text-slate-600">Capacity uses declared serving estimates across kilograms, packs and pieces. Inventory is food already on site; accepted and scheduled collections reserve additional servings automatically.</p>
        <fieldset>
          <legend className="form-label">Today's food-need urgency</legend>
          <div className="flex flex-wrap gap-2">
            {URGENCY_OPTIONS.map((option) => {
              const selected = urgency === option;
              const selectedTone = option === 'Urgent'
                ? 'border-[#C98A91] bg-[var(--danger-soft)] text-[var(--danger-deep)]'
                : option === 'Moderate'
                  ? 'border-[#E59F1C] bg-[var(--warning-soft)] text-[var(--warning)]'
                  : 'border-[#7FA890] bg-[var(--success-soft)] text-[var(--success)]';
              return <button key={option} type="button" onClick={() => setUrgency(option)} aria-pressed={selected} className={`min-h-11 flex-1 rounded-xl border px-3 py-2 text-sm font-semibold cursor-pointer ${selected ? selectedTone : 'border-[#E2E8F0] text-slate-600'}`}>{option}</button>;
            })}
          </div>
        </fieldset>
        <div>
          <label htmlFor="org-needs-note" className="form-label">Current food requirement note</label>
          <textarea id="org-needs-note" rows={3} value={needsText} onChange={(event) => setNeedsText(event.target.value)} placeholder="For example, rice and canned goods for 150 meals this week" className="form-field" />
        </div>
      </section>
      <fieldset className="surface p-4">
        <legend className="px-1 text-sm font-semibold">Accepted food categories</legend>
        <div className="flex flex-wrap gap-2">
          {FOOD_CATEGORIES.map((category) => {
            const active = acceptedCategories.includes(category);
            return <button key={category} type="button" onClick={() => setAcceptedCategories((previous) => toggleValue(previous, category))} aria-pressed={active} className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm cursor-pointer ${active ? 'border-[#1E3A5F] bg-[#DBEAFE] text-[#1E3A5F]' : 'border-[#E2E8F0] text-slate-600'}`}>{active && <Check className="h-4 w-4" aria-hidden="true" />}{category}</button>;
          })}
        </div>
        <p className="mt-3 text-xs text-slate-600">Other categories remain visible for reference, but cannot be claimed.</p>
      </fieldset>
      <fieldset className="surface p-4">
        <legend className="px-1 text-sm font-semibold">Storage facilities</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {STORAGE_TYPES.map((facility) => {
            const active = storageFacilities.includes(facility.id);
            return <button key={facility.id} type="button" onClick={() => setStorageFacilities((previous) => toggleValue(previous, facility.id))} aria-pressed={active} className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm cursor-pointer ${active ? 'border-[#1E3A5F] bg-[#DBEAFE] text-[#1E3A5F]' : 'border-[#E2E8F0] text-slate-600'}`}><span>{facility.label}</span>{active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}</button>;
          })}
        </div>
        <p className="mt-3 text-xs text-slate-600">A donation's storage requirement must match one of your facilities.</p>
      </fieldset>
      {error && <p role="alert" className="text-sm font-medium text-[var(--danger)]">{error}</p>}
      <button type="submit" className="btn-success w-full min-h-11 px-4 py-3 text-sm">Save needs and capacity</button>
    </form>
  );
}
