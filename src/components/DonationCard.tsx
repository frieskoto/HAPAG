import React from 'react';
import { MapPin, Clock, ChevronRight, AlertTriangle } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { formatDateTime } from '../utils/dateTime';

interface DonationCardProps {
  donation: any;
  onClick?: () => void;
  actionLabel?: string;
  onAction?: (e: React.MouseEvent) => void;
}

const RAIL: Record<string, string> = {
  Available: '#3B6EA5',
  Offered: '#E59F1C',
  Accepted: '#4B7A63',
  'Scheduled for Pickup': '#1E3A5F',
  Distributed: '#1E3A5F',
  Cancelled: '#B46A73',
};

export function DonationCard({ donation, onClick, actionLabel = 'View', onAction }: DonationCardProps) {
  const isExpired = donation.expiryDateTime && new Date(donation.expiryDateTime) < new Date();
  const rail = RAIL[donation.status] ?? '#64748B';

  return (
    <div
      onClick={onClick}
      style={{ ['--rail' as string]: rail }}
      className={`surface ticket p-3.5 transition ${
        onClick ? 'cursor-pointer hover:border-[#CBD5E1]' : ''
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-[13px] font-semibold leading-snug text-[#1E3A5F]">
              {onClick ? (
                <button type="button" onClick={(event) => { event.stopPropagation(); onClick(); }} className="min-h-11 w-full text-left hover:underline">
                  {donation.foodName}
                </button>
              ) : donation.foodName}
            </h3>
            {isExpired && !['Distributed', 'Cancelled'].includes(donation.status) && <AlertTriangle aria-label="Past expiry" className="h-3.5 w-3.5 shrink-0" />}
          </div>
          <p className="ref mt-0.5 text-xs text-[#64748B]">
            {donation.quantity} {donation.unit}
            <span className="mx-1.5 text-[#CBD5E1]">/</span>
            {donation.category}
          </p>
        </div>
        <StatusBadge status={donation.status} />
      </div>

      <div className="mb-3 space-y-1.5 text-xs text-[#64748B]">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{donation.approxLocation}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{formatDateTime(donation.collectionDeadline)}</span>
        </div>
      </div>

      {onAction && (
        <div className="perf pt-2.5">
          <button
            onClick={onAction}
            className="min-h-11 btn-secondary w-full py-2 text-xs"
          >
            {actionLabel}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
