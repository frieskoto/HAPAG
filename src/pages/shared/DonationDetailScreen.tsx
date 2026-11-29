import { useState } from 'react';
import { Sparkles, Calendar, Flag } from 'lucide-react';
import { FOOD_IMAGE_PRESETS } from '../../data/fixtures';
import { StatusBadge } from '../../components/StatusBadge';
import type { Donation, Role, User } from '../../types';

interface DonationDetailScreenProps {
  donation: Donation | undefined;
  activeRole: Role;
  currentUser: User | undefined;
  onBack?: () => void;
  onOpenSchedule: (id: string) => void;
  onAcceptOffer: (id: string) => void;
  onDeclineOffer: (id: string) => void;
  onAdvanceStatus: (id: string, nextStatus: Donation['status'], note: string) => void;
  onReportIssue: (refNumber: string) => void;
}

export function DonationDetailScreen({
  donation,
  activeRole,
  currentUser,
  onOpenSchedule,
  onAcceptOffer,
  onDeclineOffer,
  onAdvanceStatus,
  onReportIssue,
}: DonationDetailScreenProps) {
  const [distNote, setDistNote] = useState('Distributed safely to community families.');

  if (!donation) return null;
  const preset = FOOD_IMAGE_PRESETS.find((p) => p.id === donation.imagePreset) || FOOD_IMAGE_PRESETS[0];

  const canSeeExactAddress =
    activeRole === 'admin' ||
    (currentUser &&
      (donation.donorId === currentUser.id ||
        donation.matchedOrgId === currentUser.id ||
        donation.volunteerId === currentUser.id));

  return (
    <div className="space-y-3.5 pb-4 max-w-2xl">
      <div className={`p-4 rounded-3xl bg-gradient-to-br ${preset.bg} border border-[#E2E8F0]`}>
        <div className="flex items-center justify-between mb-2">
          <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#1E3A5F] text-[10px] font-extrabold shadow-xs">
            REF: {donation.refNumber}
          </span>
          <StatusBadge status={donation.status} />
        </div>
        <div className="flex items-center gap-3 mt-2">
          <div className="w-14 h-14 rounded-2xl bg-white/90 flex items-center justify-center text-3xl shadow-sm shrink-0">
            {preset.emoji}
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#1E3A5F] leading-snug">{donation.foodName}</h2>
            <p className="text-xs font-semibold text-slate-700">
              {donation.quantity} {donation.unit} • ~{donation.estimatedServings} servings
            </p>
            <p className="text-[11px] text-slate-600">Shop: {donation.donorName}</p>
          </div>
        </div>
      </div>

      {activeRole === 'donor' && donation.status === 'Available' && (
        <div className="p-3.5 rounded-2xl bg-[#DBEAFE]/40 border border-[#BFDBFE]">
          <p className="text-xs font-extrabold text-[#1E3A5F] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#DC4C3E]" /> Shared with all verified organizations
          </p>
          <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
            This offer was broadcast to every eligible organization. The first organization to accept
            reserves it for pickup—SmartMatch ranks it for them, not the other way around.
          </p>
        </div>
      )}

      {activeRole === 'donor' && donation.status === 'Accepted' && (
        <button
          onClick={() => onOpenSchedule(donation.id)}
          className="w-full py-3 rounded-2xl bg-[#1E3A5F] text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <Calendar className="w-4 h-4 text-[#E4655A]" /> Schedule Pickup & Assign Volunteer
        </button>
      )}

      {activeRole === 'organization' && ['Available', 'Offered'].includes(donation.status) && (
        <div className="p-3.5 rounded-2xl bg-white border-2 border-[#DC4C3E] space-y-2">
          <p className="text-xs font-extrabold text-[#1E3A5F]">Respond to Donation Offer</p>
          <p className="text-[11px] text-slate-600">
            Accepting reserves this donation exclusively for {currentUser?.orgName || 'your organization'}.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onDeclineOffer(donation.id)}
              className="flex-1 py-2.5 rounded-xl bg-[#F8FAFC] text-slate-700 text-xs font-bold cursor-pointer"
            >
              Decline
            </button>
            <button
              onClick={() => onAcceptOffer(donation.id)}
              className="flex-1 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold cursor-pointer"
            >
              Accept Donation
            </button>
          </div>
        </div>
      )}

      {activeRole === 'organization' && donation.status === 'Scheduled for Pickup' && (
        <div className="p-3.5 rounded-2xl bg-[#DBEAFE]/70 border border-[#3B6EA5] space-y-2">
          <p className="text-xs font-extrabold text-[#1E3A5F]">Confirm Community Distribution</p>
          <input
            type="text"
            value={distNote}
            onChange={(e) => setDistNote(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-white text-xs border border-[#BFDBFE]"
          />
          <button
            onClick={() => onAdvanceStatus(donation.id, 'Distributed', distNote)}
            className="w-full py-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold cursor-pointer"
          >
            Confirm Food Distributed to Beneficiaries
          </button>
        </div>
      )}

      {activeRole === 'volunteer' && currentUser && donation.volunteerId === currentUser.id && (
        <div className="p-3.5 rounded-2xl bg-[#1E3A5F] text-white space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#E4655A]">Active Pickup Controls</span>
            <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">{donation.status}</span>
          </div>
          {donation.status === 'Scheduled for Pickup' && (
            <button
              onClick={() =>
                onAdvanceStatus(
                  donation.id,
                  'Distributed',
                  `Collected from the shop and handed over to ${donation.matchedOrgName || 'the organization'}.`
                )
              }
              className="w-full py-2.5 rounded-xl bg-[#DC4C3E] text-white text-xs font-bold cursor-pointer"
            >
              Confirm Handover to Organization
            </button>
          )}
        </div>
      )}

      <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0]">
        <h3 className="text-xs font-extrabold text-[#1E3A5F] mb-3">Live Donation Tracking & Audit Log</h3>
        <div className="space-y-3 border-l-2 border-[#3B6EA5] ml-2 pl-3.5">
          {donation.timeline.map((step, index) => (
            <div key={index} className="relative">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC4C3E] absolute -left-[19px] top-1 ring-4 ring-white" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#1E3A5F]">{step.status}</span>
                <span className="text-[10px] text-slate-400">{step.time}</span>
              </div>
              <p className="text-[10px] font-semibold text-[#3B6EA5]">{step.actor}</p>
              <p className="text-[11px] text-slate-600 mt-0.5">{step.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 text-xs">
        <h3 className="font-extrabold text-[#1E3A5F]">Food Safety & Handling Details</h3>
        <p className="text-slate-600 leading-relaxed">{donation.description}</p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0]">
            <span className="text-[10px] text-slate-400 block">Storage Requirement</span>
            <strong className="text-[#1E3A5F]">{donation.storageReq}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0]">
            <span className="text-[10px] text-slate-400 block">Collection Deadline</span>
            <strong className="text-[#DC4C3E]">{donation.collectionDeadline}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0]">
            <span className="text-[10px] text-slate-400 block">Prepared</span>
            <strong className="text-slate-700">{donation.prepDateTime}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0]">
            <span className="text-[10px] text-slate-400 block">Best Before</span>
            <strong className="text-slate-700">{donation.expiryDateTime}</strong>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#F8FAFC]/60">
          <span className="text-[10px] font-bold text-slate-500 block">
            {canSeeExactAddress ? 'Exact Pickup Location (Authorized):' : 'Approximate Area (Privacy Protected):'}
          </span>
          <span className="font-bold text-[#1E3A5F]">
            {canSeeExactAddress ? donation.exactPickupAddress : donation.approxLocation}
          </span>
        </div>

        {donation.allergens?.length > 0 && (
          <p className="text-[11px] text-slate-600">
            <strong className="text-[#1E3A5F]">Allergens:</strong> {donation.allergens.join(', ')}
          </p>
        )}
      </div>

      <button
        onClick={() => onReportIssue(donation.refNumber)}
        className="w-full py-2.5 rounded-xl border border-[#FECACA] text-[#A8372B] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#FEF2F2] transition cursor-pointer"
      >
        <Flag className="w-3.5 h-3.5" /> Report Food Safety or Delivery Concern
      </button>
    </div>
  );
}
