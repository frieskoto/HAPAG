import React from 'react';
import { Heart, MapPin, Users, AlertTriangle, ChevronRight } from 'lucide-react';

interface OrganizationDashboardProps {
  org: any;
  donations: any[];
  onUpdateUrgency: (urgency: string) => void;
  onOpenNeeds: () => void;
  onOpenOffers: () => void;
  onViewDonation: (id: string) => void;
}

export function OrganizationDashboard({
  org,
  donations,
  onUpdateUrgency,
  onOpenNeeds,
  onOpenOffers,
  onViewDonation,
}: OrganizationDashboardProps) {
  const matchedCount = donations.filter((d) => d.matchedOrgId === org.id && d.status === 'Offered').length;
  const acceptedCount = donations.filter((d) => d.matchedOrgId === org.id && d.status === 'Accepted').length;
  const remainingCapacity = org.maxCapacity - org.currentLoad;

  const urgencyOptions = ['Low', 'Moderate', 'Urgent'];

  return (
    <div className="space-y-4">
      {/* Hero Card */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#2D6A4F] to-[#1B4332] text-white shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[#D8F3DC] text-[10px] font-bold">
            <Heart className="w-3 h-3 text-[#F48C06] fill-[#F48C06]" />
            {org.verificationStatus} • {org.city}
          </span>
        </div>
        <h1 className="text-lg font-extrabold leading-snug mb-1">{org.orgName}</h1>
        <p className="text-xs text-[#D8F3DC]/80 mb-4">{org.orgType} • Serves {org.peopleServed} people daily</p>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-white/10 rounded-xl p-2">
            <p className="text-[9px] text-[#D8F3DC] font-semibold">Current Need</p>
            <p className="text-sm font-extrabold text-[#F48C06] mt-1">{org.urgency}</p>
          </div>
          <div className="bg-white/10 rounded-xl p-2">
            <p className="text-[9px] text-[#D8F3DC] font-semibold">Storage Available</p>
            <p className="text-sm font-extrabold text-[#D8F3DC] mt-1">{remainingCapacity} units</p>
          </div>
        </div>

        <button
          onClick={onOpenNeeds}
          className="w-full py-2.5 rounded-xl bg-[#E85D04] hover:bg-[#F48C06] text-white font-bold text-xs transition cursor-pointer"
        >
          Update Needs & Capacity
        </button>
      </div>

      {/* Urgency Quick Select */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
        <label className="text-xs font-bold text-[#1B4332] block mb-2">Set Current Food Need Urgency</label>
        <div className="flex gap-2">
          {urgencyOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => onUpdateUrgency(opt)}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                org.urgency === opt
                  ? 'bg-[#E85D04] text-white'
                  : 'bg-[#F3ECE1] text-[#1B4332] hover:bg-[#E7DEC8]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Offers & Capacity */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">New SmartMatch Offers</p>
          <p className="text-xl font-extrabold text-[#2D6A4F] mt-0.5">{matchedCount}</p>
          <span className="text-[10px] text-stone-500">Ready to review</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Accepted (Scheduled)</p>
          <p className="text-xl font-extrabold text-[#E85D04] mt-0.5">{acceptedCount}</p>
          <span className="text-[10px] text-stone-500">In transit</span>
        </div>
      </div>

      {/* Accepted Categories */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-extrabold text-[#1B4332]">Accepted Food Categories</h3>
          <button
            onClick={onOpenNeeds}
            className="text-[9px] text-[#E85D04] font-bold hover:underline cursor-pointer"
          >
            Edit
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {org.acceptedCategories.map((cat: string) => (
            <span key={cat} className="px-2 py-1 rounded-lg bg-[#D8F3DC] text-[#1B4332] text-[9px] font-bold">
              {cat}
            </span>
          ))}
        </div>
      </div>

      {/* Storage Facilities */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
        <h3 className="text-xs font-extrabold text-[#1B4332] mb-2">Storage Facilities</h3>
        <div className="flex flex-wrap gap-1.5">
          {org.storageFacilities.map((storage: string) => (
            <span key={storage} className="px-2 py-1 rounded-lg bg-[#F3ECE1] text-[#1B4332] text-[9px] font-bold">
              {storage}
            </span>
          ))}
        </div>
      </div>

      {/* Current Needs Text */}
      <div className="p-3.5 rounded-2xl bg-[#D8F3DC]/40 border border-[#B7E4C7]">
        <p className="text-[10px] text-stone-700 italic leading-relaxed">"{org.currentNeedsText}"</p>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={onOpenOffers}
          className="py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold transition cursor-pointer"
        >
          View Offers
        </button>
        <button
          onClick={() => alert('Browse available donations nearby')}
          className="py-2.5 rounded-xl bg-[#F3ECE1] hover:bg-[#E7DEC8] text-[#1B4332] text-xs font-bold transition cursor-pointer"
        >
          Discover Donations
        </button>
      </div>
    </div>
  );
}
