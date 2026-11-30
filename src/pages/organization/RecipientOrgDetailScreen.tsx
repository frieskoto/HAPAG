import { ShieldCheck, ShieldAlert } from 'lucide-react';
import type { Donation, User } from '../../types';
import { getRemainingOrgCapacity } from '../../utils/donationEligibility';

interface RecipientOrgDetailScreenProps {
  org: User | undefined;
  donations?: Donation[];
  onBack?: () => void;
}

export function RecipientOrgDetailScreen({
  org,
  donations = [],
}: RecipientOrgDetailScreenProps) {
  if (!org) return null;
  const isVerified = org.verified && org.verificationStatus === 'Verified' && !org.suspended;
  const verificationLabel = org.suspended ? 'Suspended' : isVerified ? 'Verified' : org.verificationStatus || 'Unverified';
  const VerificationIcon = isVerified ? ShieldCheck : ShieldAlert;
  const maxCapacity = org.maxCapacity ?? 0;
  const currentLoad = org.currentLoad ?? 0;
  const storageFacilities = org.storageFacilities ?? [];
  const acceptedCategories = org.acceptedCategories ?? [];
  const pickupAvailability = (org as User & { pickupAvailability?: string }).pickupAvailability ?? 'Confirm when scheduling';
  const currentNeedsText = (org as User & { currentNeedsText?: string }).currentNeedsText ?? '';

  return (
    <div className="single-panel space-y-4 max-w-3xl">
      <div className="surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${isVerified ? 'bg-[var(--success-soft)] text-[var(--success)]' : 'bg-[#FFFBEB] text-[var(--warning)]'}`}>
            <VerificationIcon className="h-4 w-4" aria-hidden="true" /> {verificationLabel} {org.orgType}
          </span>
          <span className="text-xs font-semibold text-[var(--warning)]">{org.urgency} priority</span>
        </div>
        <h2 className="text-lg font-semibold text-[#1E3A5F]">{org.orgName}</h2>
        <p className="text-xs text-slate-500 mb-3">
          {org.barangay} • Managed by {org.name}
        </p>

        <div className="p-3 rounded-[14px] bg-[#FFFFFF] border border-[#E2E8F0] text-xs text-slate-700 mb-3">
          <span className="font-bold text-[#1E3A5F] block mb-0.5">Current community need:</span>
          {currentNeedsText || 'Active community feeding program'}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs mb-3">
          <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
            <span className="text-xs text-slate-500 block">People served</span>
            <strong className="text-[#1E3A5F]">{org.peopleServed ?? 0} Beneficiaries</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
            <span className="text-xs text-slate-500 block">Remaining capacity</span>
            <strong className="text-[#1E3A5F]">{getRemainingOrgCapacity(org, donations)} estimated servings</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
            <span className="text-xs text-slate-500 block">Storage facilities</span>
            <strong className="text-[#1E3A5F]">{storageFacilities.join(', ')}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
            <span className="text-xs text-slate-500 block">Collection window</span>
            <strong className="text-[#1E3A5F]">{pickupAvailability}</strong>
          </div>
        </div>

        <div className="mb-4">
          <span className="text-xs font-bold text-[#1E3A5F] block mb-1">Accepted food categories:</span>
          <div className="flex flex-wrap gap-1">
            {acceptedCategories.map((c) => (
              <span key={c} className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A5F] text-xs font-semibold">
                {c}
              </span>
            ))}
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--muted)]">Organizations choose from available donations in SmartMatch. Shops do not assign a recipient.</p>
      </div>
    </div>
  );
}
