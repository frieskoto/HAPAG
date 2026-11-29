import type { Donation } from '../types';

interface StatusBadgeProps {
  status: Donation['status'];
}

const TONES: Record<string, { bg: string; text: string; dot: string }> = {
  Available: { bg: 'bg-[#EFF6FF]', text: 'text-[#1E3A5F]', dot: 'bg-[#3B6EA5]' },
  Offered: { bg: 'bg-[#FFFBEB]', text: 'text-[#8A5A0A]', dot: 'bg-[#E59F1C]' },
  Accepted: { bg: 'bg-[#FEF2F2]', text: 'text-[#A8372B]', dot: 'bg-[#DC4C3E]' },
  'Scheduled for Pickup': { bg: 'bg-[#FEF2F2]', text: 'text-[#A8372B]', dot: 'bg-[#DC4C3E]' },
  Distributed: { bg: 'bg-[#1E3A5F]', text: 'text-white', dot: 'bg-[#EFF6FF]' },
  Cancelled: { bg: 'bg-[#FEE2E2]', text: 'text-[#8C2F25]', dot: 'bg-[#B93A2F]' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const tone = TONES[status] ?? { bg: 'bg-[#F1F5F9]', text: 'text-[#334155]', dot: 'bg-[#64748B]' };

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone.bg} ${tone.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}
