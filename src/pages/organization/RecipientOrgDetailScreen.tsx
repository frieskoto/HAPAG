import type { Donation, User } from '../../types';

interface RecipientOrgDetailScreenProps {
  org: User | undefined;
  donation: Donation | undefined;
  onBack?: () => void;
  onSendOffer: (org: User) => void;
}

export function RecipientOrgDetailScreen({
  org,
  donation,
  onSendOffer,
}: RecipientOrgDetailScreenProps) {
  if (!org) return null;
  const maxCapacity = org.maxCapacity ?? 0;
  const currentLoad = org.currentLoad ?? 0;
  const storageFacilities = org.storageFacilities ?? [];
  const acceptedCategories = org.acceptedCategories ?? [];
  const pickupAvailability = (org as User & { pickupAvailability?: string }).pickupAvailability ?? '8:00 AM - 6:00 PM';
  const currentNeedsText = (org as User & { currentNeedsText?: string }).currentNeedsText ?? '';

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="p-4 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="px-2.5 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A5F] text-[10px] font-bold">
            ✓ Verified {org.orgType}
          </span>
          <span className="text-xs font-bold text-[#DC4C3E]">{org.urgency} Priority</span>
        </div>
        <h2 className="text-lg font-extrabold text-[#1E3A5F]">{org.orgName}</h2>
        <p className="text-xs text-slate-500 mb-3">
          {org.barangay} • Managed by {org.name}
        </p>

        <div className="p-3 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs text-slate-700 mb-3">
          <span className="font-bold text-[#1E3A5F] block mb-0.5">Current Community Need:</span>
          {currentNeedsText || 'Active community feeding program'}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs mb-3">
          <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
            <span className="text-[10px] text-slate-500 block">People Served</span>
            <strong className="text-[#1E3A5F]">{org.peopleServed ?? 0} Beneficiaries</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
            <span className="text-[10px] text-slate-500 block">Remaining Capacity</span>
            <strong className="text-[#1E3A5F]">{maxCapacity - currentLoad} units</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
            <span className="text-[10px] text-slate-500 block">Storage Facilities</span>
            <strong className="text-[#1E3A5F]">{storageFacilities.join(', ')}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
            <span className="text-[10px] text-slate-500 block">Collection Window</span>
            <strong className="text-[#1E3A5F]">{pickupAvailability}</strong>
          </div>
        </div>

        <div className="mb-4">
          <span className="text-[11px] font-bold text-[#1E3A5F] block mb-1">Accepted Food Categories:</span>
          <div className="flex flex-wrap gap-1">
            {acceptedCategories.map((c) => (
              <span key={c} className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A5F] text-[10px] font-semibold">
                {c}
              </span>
            ))}
          </div>
        </div>

        {donation && donation.status === 'Available' && (
          <button
            onClick={() => onSendOffer(org)}
            className="w-full py-3 rounded-2xl bg-[#DC4C3E] text-white font-bold text-xs shadow-md cursor-pointer"
          >
            Send Donation Offer to {org.orgName}
          </button>
        )}
      </div>
    </div>
  );
}
