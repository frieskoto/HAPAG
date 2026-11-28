import { Truck, Award, ChevronRight } from 'lucide-react';

interface VolunteerDashboardProps {
  volunteer: any;
  donations: any[];
  onToggleAvailability: () => void;
  onOpenAssignments: () => void;
}

export function VolunteerDashboard({
  volunteer,
  donations,
  onToggleAvailability,
  onOpenAssignments,
}: VolunteerDashboardProps) {
  const availableTasks = donations.filter((d) => d.status === 'Accepted' && !d.volunteerId).length;
  const activeTasks = donations.filter((d) => d.volunteerId === volunteer.id && d.status !== 'Distributed').length;

  return (
    <div className="space-y-4">
      {/* Hero Card */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1B4332] to-[#2D6A4F] text-white shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[#D8F3DC] text-[10px] font-bold">
            <Truck className="w-3 h-3" />
            {volunteer.verificationStatus}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              volunteer.available ? 'bg-green-500/30 text-green-100' : 'bg-gray-500/30 text-gray-100'
            }`}
          >
            {volunteer.available ? '🟢 Online' : '⚫ Offline'}
          </span>
        </div>
        <h1 className="text-lg font-extrabold leading-snug mb-1">{volunteer.name}</h1>
        <p className="text-xs text-[#D8F3DC]/80 mb-4">{volunteer.vehicleType} • {volunteer.maxCarryCapacity}</p>

        <button
          onClick={onToggleAvailability}
          className={`w-full py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
            volunteer.available
              ? 'bg-orange-500 hover:bg-orange-600 text-white'
              : 'bg-[#2D6A4F] hover:bg-[#3A8363] text-white'
          }`}
        >
          {volunteer.available ? '📴 Go Offline' : '📱 Go Online for Pickups'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Completed Deliveries</p>
          <p className="text-xl font-extrabold text-[#2D6A4F] mt-0.5">{volunteer.completedDeliveries}</p>
          <span className="text-[10px] text-stone-500">Total rides</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Rating</p>
          <p className="text-xl font-extrabold text-[#F48C06] mt-0.5">⭐ {volunteer.rating}</p>
          <span className="text-[10px] text-stone-500">From recipients</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Available Tasks</p>
          <p className="text-xl font-extrabold text-[#E85D04] mt-0.5">{availableTasks}</p>
          <span className="text-[10px] text-stone-500">Ready now</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1] shadow-sm">
          <p className="text-[11px] text-stone-500 font-semibold">Active Tasks</p>
          <p className="text-xl font-extrabold text-[#1B4332] mt-0.5">{activeTasks}</p>
          <span className="text-[10px] text-stone-500">In progress</span>
        </div>
      </div>

      {/* Nearby Available Pickups */}
      {availableTasks > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#D8F3DC]/65 border border-[#B7E4C7]">
          <h3 className="text-xs font-extrabold text-[#1B4332] mb-2">🎯 Available Pickups Near You</h3>
          <p className="text-[10px] text-stone-700 mb-3">
            {availableTasks} donation{availableTasks !== 1 ? 's' : ''} waiting for a rider in your area.
          </p>
          <button
            onClick={onOpenAssignments}
            className="w-full py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
          >
            Browse & Accept Tasks
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Vehicle Info */}
      <div className="p-3.5 rounded-2xl bg-white border border-[#F3ECE1]">
        <h3 className="text-xs font-extrabold text-[#1B4332] mb-2">🚗 Delivery Vehicle</h3>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#2D6A4F]" />
            <span className="text-[11px] text-stone-700 font-semibold">{volunteer.vehicleType}</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#2D6A4F]" />
            <span className="text-[11px] text-stone-700 font-semibold">Max Capacity: {volunteer.maxCarryCapacity}</span>
          </div>
        </div>
      </div>

      {/* Joined Date */}
      <div className="text-center">
        <p className="text-[10px] text-stone-500">
          Joined HAPAG on <span className="font-bold text-[#1B4332]">{volunteer.joinedDate}</span>
        </p>
      </div>
    </div>
  );
}
