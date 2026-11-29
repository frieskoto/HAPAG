import { useState } from 'react';
import type { Donation, User } from '../../types';

interface PickupSchedulingScreenProps {
  donation: Donation | undefined;
  volunteers: User[];
  onBack?: () => void;
  onConfirmSchedule: (
    donationId: string,
    payload: {
      date: string;
      time: string;
      volunteerId: string;
      volunteerName: string;
      instructions: string;
    }
  ) => void;
}

export function PickupSchedulingScreen({
  donation,
  volunteers,
  onConfirmSchedule,
}: PickupSchedulingScreenProps) {
  const [date, setDate] = useState('Today, Nov 29');
  const [time, setTime] = useState('3:30 PM');
  const [selectedVolId, setSelectedVolId] = useState(volunteers[0]?.id || 'user-vol-1');
  const [instructions, setInstructions] = useState(donation?.instructions || '');

  if (!donation) return null;
  const selectedVol = volunteers.find((v) => v.id === selectedVolId) || volunteers[0];

  return (
    <div className="space-y-4 max-w-xl">
      <div>
        <h2 className="text-lg font-extrabold text-[#1E3A5F]">Schedule Food Pickup</h2>
        <p className="text-[11px] text-slate-500">
          {donation.refNumber} • {donation.foodName} → {donation.matchedOrgName || 'Organization'}
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Pickup Date</label>
            <select
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
            >
              <option>Today, Nov 29</option>
              <option>Tomorrow, Nov 30</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Pickup Time</label>
            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
            >
              <option>2:30 PM</option>
              <option>3:30 PM</option>
              <option>4:30 PM</option>
              <option>5:15 PM</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Assign Volunteer / Delivery Partner</label>
          <select
            value={selectedVolId}
            onChange={(e) => setSelectedVolId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
          >
            {volunteers.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.vehicleType})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Pickup Notes & Handling</label>
          <textarea
            rows={2}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
          />
        </div>

        <button
          onClick={() => {
            if (!selectedVol) return;
            onConfirmSchedule(donation.id, {
              date,
              time,
              volunteerId: selectedVol.id,
              volunteerName: selectedVol.name,
              instructions,
            });
          }}
          className="w-full py-3 rounded-2xl bg-[#DC4C3E] text-white font-bold text-xs shadow-md cursor-pointer"
        >
          Confirm Pickup Schedule
        </button>
      </div>
    </div>
  );
}
