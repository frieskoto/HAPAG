import React from 'react';
import { MapPin, Clock, ChevronRight, AlertTriangle } from 'lucide-react';

interface DonationCardProps {
  donation: any;
  onClick?: () => void;
  actionLabel?: string;
  onAction?: (e: React.MouseEvent) => void;
}

export function DonationCard({ donation, onClick, actionLabel = 'View', onAction }: DonationCardProps) {
  const statusColors: Record<string, string> = {
    Available: 'bg-blue-100 text-blue-800',
    Offered: 'bg-amber-100 text-amber-800',
    Accepted: 'bg-purple-100 text-purple-800',
    'Scheduled for Pickup': 'bg-orange-100 text-orange-800',
    'Picked Up': 'bg-cyan-100 text-cyan-800',
    Delivered: 'bg-green-100 text-green-800',
    Distributed: 'bg-emerald-100 text-emerald-800',
    Cancelled: 'bg-gray-100 text-gray-800',
  };

  const isExpired = donation.expiryDateTime && new Date(donation.expiryDateTime) < new Date();

  return (
    <div
      onClick={onClick}
      className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm hover:shadow-md transition cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <h3 className="text-xs font-extrabold text-[#1B4332] truncate">{donation.foodName}</h3>
            {isExpired && <AlertTriangle className="w-3 h-3 text-red-600 shrink-0" />}
          </div>
          <p className="text-[10px] text-stone-500">
            {donation.quantity} {donation.unit} • {donation.category}
          </p>
        </div>
        <span className={`px-2 py-1 rounded-lg text-[9px] font-bold whitespace-nowrap ${statusColors[donation.status] || 'bg-gray-100 text-gray-800'}`}>
          {donation.status}
        </span>
      </div>

      <div className="space-y-1.5 mb-3 text-[10px] text-stone-600">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
          <span className="truncate">{donation.approxLocation}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
          <span>Until {donation.collectionDeadline}</span>
        </div>
      </div>

      {onAction && (
        <button
          onClick={onAction}
          className="w-full py-2 rounded-xl bg-[#F3ECE1] hover:bg-[#E7DEC8] text-[#1B4332] text-[10px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
        >
          {actionLabel}
          <ChevronRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
