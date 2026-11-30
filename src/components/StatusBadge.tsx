import type { Donation } from '../types';

interface StatusBadgeProps {
  status: Donation['status'];
}

const TONES: Record<string, { bg: string; text: string; dot: string }> = {
  Available: { bg: 'bg-[#EFF6FF]', text: 'text-[#1E3A5F]', dot: 'bg-[#3B6EA5]' },
  Offered: { bg: 'bg-[#FFFBEB]', text: 'text-[#8A5A0A]', dot: 'bg-[#E59F1C]' },
  Accepted: { bg: 'bg-[var(--success-soft)]', text: 'text-[var(--success)]', dot: 'bg-[var(--success)]' },
  'Scheduled for Pickup': { bg: 'bg-[#DBEAFE]', text: 'text-[#1E3A5F]', dot: 'bg-[#1E3A5F]' },
  Distributed: { bg: 'bg-[var(--success-soft)]', text: 'text-[var(--success)]', dot: 'bg-[var(--success)]' },
  Cancelled: { bg: 'bg-[var(--danger-soft)]', text: 'text-[var(--danger-deep)]', dot: 'bg-[var(--danger)]' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const tone = TONES[status] ?? { bg: 'bg-[#F1F5F9]', text: 'text-[#334155]', dot: 'bg-[#64748B]' };

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${tone.bg} ${tone.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}
