import { useState } from 'react';
import { Check } from 'lucide-react';
import type { User } from '../../types';
import { FOOD_CATEGORIES, STORAGE_TYPES } from '../../data/constants';

interface OrganizationNeedsScreenProps {
  org: User | undefined;
  onBack?: () => void;
  onSave: (updates: {
    peopleServed: number;
    maxCapacity: number;
    urgency: string;
    currentNeedsText: string;
    acceptedCategories: string[];
    storageFacilities: string[];
  }) => void;
}

const URGENCY_OPTIONS = ['Low', 'Moderate', 'Urgent'];

export function OrganizationNeedsScreen({ org, onSave }: OrganizationNeedsScreenProps) {
  const orgWithNeeds = org as (User & { currentNeedsText?: string }) | undefined;
  const [peopleServed, setPeopleServed] = useState(org?.peopleServed || 150);
  const [maxCapacity, setMaxCapacity] = useState(org?.maxCapacity || 250);
  const [urgency, setUrgency] = useState(org?.urgency || 'Urgent');
  const [needsText, setNeedsText] = useState(orgWithNeeds?.currentNeedsText || '');
  const [acceptedCategories, setAcceptedCategories] = useState<string[]>(
    org?.acceptedCategories ?? []
  );
  const [storageFacilities, setStorageFacilities] = useState<string[]>(
    org?.storageFacilities ?? []
  );

  const toggleValue = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  return (
    <div className="max-w-xl space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#1E3A5F]">Update needs and capacity</h2>
        <p className="mt-0.5 text-[11.5px] text-[#64748B]">
          These values decide which Shop offers SmartMatch can rank for {org?.orgName ?? 'your organization'}.
        </p>
      </div>

      <section className="surface p-4">
        <h3 className="mb-3 text-[12px] font-semibold text-[#1E3A5F]">Daily capacity</h3>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="org-people-served"
              className="mb-1 block text-[11px] font-semibold text-[#1E3A5F]"
            >
              Beneficiaries served daily
            </label>
            <input
              id="org-people-served"
              type="number"
              min={0}
              value={peopleServed}
              onChange={(e) => setPeopleServed(Number(e.target.value))}
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-2 text-[12px]"
            />
          </div>
          <div>
            <label
              htmlFor="org-max-capacity"
              className="mb-1 block text-[11px] font-semibold text-[#1E3A5F]"
            >
              Max storage capacity (units)
            </label>
            <input
              id="org-max-capacity"
              type="number"
              min={1}
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-2 text-[12px]"
            />
          </div>
        </div>

        <p className="mb-1 mt-3 text-[11px] font-semibold text-[#1E3A5F]">Today’s food-need urgency</p>
        <div className="flex gap-1 rounded-lg bg-[#F8FAFC] p-1" role="group" aria-label="Today’s food-need urgency">
          {URGENCY_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setUrgency(opt)}
              aria-pressed={urgency === opt}
              className={`flex-1 cursor-pointer rounded-md py-1.5 text-[11.5px] font-semibold transition ${
                urgency === opt
                  ? 'bg-white text-[#1E3A5F] shadow-[0_1px_2px_rgba(30,58,95,0.08)]'
                  : 'text-[#64748B] hover:text-[#1E3A5F]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <label
          htmlFor="org-needs-note"
          className="mb-1 mt-3 block text-[11px] font-semibold text-[#1E3A5F]"
        >
          Current food requirement note
        </label>
        <textarea
          id="org-needs-note"
          rows={2}
          value={needsText}
          onChange={(e) => setNeedsText(e.target.value)}
          placeholder="e.g. Rice and canned goods for 150 meals this week"
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-2 text-[12px]"
        />
      </section>

      <section className="surface p-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="text-[12px] font-semibold text-[#1E3A5F]">Accepted food categories</h3>
          <span className="ref text-[10.5px] text-[#94A3B8]">{acceptedCategories.length} selected</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FOOD_CATEGORIES.map((category) => {
            const active = acceptedCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => setAcceptedCategories((prev) => toggleValue(prev, category))}
                aria-pressed={active}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'border-[#1E3A5F] bg-[#DBEAFE] text-[#1E3A5F]'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] hover:border-[#BFDBFE] hover:text-[#1E3A5F]'
                }`}
              >
                {active && <Check className="h-3 w-3" />}
                {category}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-[#94A3B8]">
          Offers in unchecked categories stay listed but SmartMatch caps their score.
        </p>
      </section>

      <section className="surface p-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="text-[12px] font-semibold text-[#1E3A5F]">Storage facilities</h3>
          <span className="ref text-[10.5px] text-[#94A3B8]">{storageFacilities.length} selected</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {STORAGE_TYPES.map((facility) => {
            const active = storageFacilities.includes(facility.id);
            return (
              <button
                key={facility.id}
                type="button"
                onClick={() => setStorageFacilities((prev) => toggleValue(prev, facility.id))}
                aria-pressed={active}
                title={facility.label}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium transition ${
                  active
                    ? 'border-[#1E3A5F] bg-[#DBEAFE] text-[#1E3A5F]'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] hover:border-[#BFDBFE] hover:text-[#1E3A5F]'
                }`}
              >
                <span aria-hidden="true">{facility.icon}</span>
                <span className="min-w-0 flex-1 truncate">{facility.label}</span>
                {active && <Check className="h-3 w-3 shrink-0" />}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-[#94A3B8]">
          Only offers stored the way you can hold them are treated as a storage match.
        </p>
      </section>

      <button
        onClick={() =>
          onSave({
            peopleServed: Math.max(0, peopleServed || 0),
            maxCapacity: Math.max(1, org?.currentLoad ?? 0, maxCapacity || 1),
            urgency,
            currentNeedsText: needsText,
            acceptedCategories,
            storageFacilities,
          })
        }
        className="btn-primary w-full py-2.5 text-[12.5px]"
      >
        Save needs and capacity
      </button>
    </div>
  );
}
