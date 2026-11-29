import { useState, useMemo, type Dispatch, type SetStateAction } from 'react';
import { Sparkles, Compass, MapPin, Clock } from 'lucide-react';
import { calculateDonationMatches } from '../../utils/smartmatch';
import { MapView, getCityCoords } from '../../components';
import { StatusBadge } from '../../components/StatusBadge';
import type { Donation, User } from '../../types';

interface SmartMatchScreenProps {
  org: User | undefined;
  donations: Donation[];
  radiusSteps: number[];
  currentRadiusIndex: number;
  setCurrentRadiusIndex: Dispatch<SetStateAction<number>>;
  onAcceptOffer: (donationId: string) => void;
  onViewDonation: (donationId: string) => void;
  onAdvanceStatus: (id: string, nextStatus: Donation['status'], note: string) => void;
}

export function SmartMatchScreen({
  org,
  donations,
  radiusSteps,
  currentRadiusIndex,
  setCurrentRadiusIndex,
  onAcceptOffer,
  onViewDonation,
  onAdvanceStatus,
}: SmartMatchScreenProps) {
  const lastStepIndex = Math.max(0, radiusSteps.length - 1);
  const activeStepIndex = Math.min(currentRadiusIndex, lastStepIndex);
  const currentRadiusKm = radiusSteps[activeStepIndex] || 10;

  const offersOnBoard = useMemo(
    () => donations.filter((d) => ['Available', 'Offered'].includes(d.status)),
    [donations]
  );

  const matches = useMemo(
    () => calculateDonationMatches(org, offersOnBoard, currentRadiusKm),
    [org, offersOnBoard, currentRadiusKm]
  );

  const [expandedScoreId, setExpandedScoreId] = useState<string | null>(null);

  if (!org) {
    return (
      <div className="p-6 rounded-3xl bg-white text-center border border-[#E2E8F0]">
        <p className="text-xs font-bold text-[#1E3A5F]">Sign in as an organization to use SmartMatch.</p>
      </div>
    );
  }

  const eligibleMatches = matches.filter((m) => m.withinRadius);
  const scheduled = donations.filter(
    (d) =>
      d.matchedOrgId === org.id &&
      ['Accepted', 'Scheduled for Pickup'].includes(d.status)
  );
  const mapCenter: [number, number] =
    org.lat && org.lng ? [org.lng, org.lat] : getCityCoords(org.city);
  const mapZoom = activeStepIndex === 0 ? 13 : activeStepIndex === 1 ? 12 : 11;

  return (
    <div className="space-y-3.5">
      <div>
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#DC4C3E]" />
          <h2 className="text-lg font-extrabold text-[#1E3A5F]">SmartMatch Engine</h2>
        </div>
        <p className="text-[11px] text-slate-600 leading-snug">
          Every Shop offer is broadcast to all verified organizations. SmartMatch ranks them for{' '}
          <span className="font-bold">your storage, capacity, distance & deadline</span>—your organization decides what to claim.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start">
        {/* Map panel: first on mobile, right-hand column on desktop */}
        <div className="order-1 space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-sm lg:order-2 lg:sticky lg:top-4 lg:self-start">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="text-xs font-extrabold text-[#1E3A5F] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#DC4C3E]" /> Offers Near {org.city}
            </span>
            <span className="text-[10px] text-slate-500">Real Metro Manila Coordinates</span>
          </div>

          <div className="rounded-xl bg-[#1E3A5F] p-3 text-white shadow-md">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="flex items-center gap-1.5 text-xs font-bold">
                <Compass className="w-4 h-4 text-[#E4655A]" /> Search Radius
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#DC4C3E] text-[10px] font-extrabold">
                Within {currentRadiusKm} km
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={lastStepIndex}
              step={1}
              value={activeStepIndex}
              onChange={(e) => setCurrentRadiusIndex(Number(e.target.value))}
              aria-label="SmartMatch search radius"
              className="w-full h-1.5 cursor-pointer accent-[#E4655A]"
            />
            <div className="mt-1 flex justify-between text-[10px] font-semibold text-[#DBEAFE]/80">
              {radiusSteps.map((km) => (
                <span key={km}>{km} km</span>
              ))}
            </div>
            <p className="mt-1.5 text-[10px] text-[#DBEAFE] leading-snug">
              Drag to widen the radius when your transport and storage allow.
            </p>
          </div>

          <div className="w-full h-[60vh] min-h-[400px] lg:h-[calc(100vh-260px)] rounded-xl overflow-hidden border border-[#E2E8F0]">
            <MapView
              center={mapCenter}
              zoom={mapZoom}
              items={[
                {
                  id: org.id,
                  lng: mapCenter[0],
                  lat: mapCenter[1],
                  name: org.orgName || org.name,
                  subtitle: `${org.city} • Serves ${org.peopleServed ?? 0} • ${org.urgency ?? 'Moderate'} need`,
                  type: 'organization' as const,
                  urgency: (org.urgency as 'Urgent' | 'Moderate' | 'Low' | undefined) ?? 'Moderate',
                },
                ...eligibleMatches.map((m) => ({
                  id: m.donation.id,
                  lng: getCityCoords(m.donation.donorCity)[0],
                  lat: getCityCoords(m.donation.donorCity)[1],
                  name: m.donation.donorName,
                  subtitle: `${m.donation.foodName} • ${m.donation.quantity} ${m.donation.unit} • ${m.distanceKm} km (${m.travelMins} min)`,
                  type: 'donation' as const,
                })),
              ]}
              radiusKm={currentRadiusKm}
              radiusCenter={mapCenter}
            />
          </div>
        </div>

        {/* Ranked Shop offers */}
        <div className="order-2 space-y-2.5 lg:order-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Ranked Shop Offers ({eligibleMatches.length})
            </h3>
            <span className="text-[10px] font-semibold text-slate-500">
              {(org.acceptedCategories ?? []).length} categories accepted
            </span>
          </div>

          {matches.length === 0 && (
            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] text-center">
              <p className="text-xs font-bold text-[#1E3A5F]">No Shop offers on the board right now.</p>
              <p className="text-[11px] text-slate-500 mt-1">
                New offers are broadcast to all verified organizations as soon as a Shop posts.
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            {matches.map((match, idx) => {
              const isTop = idx === 0 && match.withinRadius;
              const isExpanded = expandedScoreId === match.donation.id;
              const alreadyMine = match.donation.matchedOrgId === org.id;
              const claimable = match.withinRadius && match.donation.status === 'Available';

              return (
                <div
                  key={match.donation.id}
                  className={`p-3.5 rounded-2xl border transition flex flex-col justify-between ${
                    !match.withinRadius
                      ? 'bg-slate-100/70 border-slate-200 opacity-65'
                      : alreadyMine
                      ? 'bg-white border-2 border-[#3B6EA5] shadow-md'
                      : isTop
                      ? 'bg-white border-2 border-[#1E3A5F] shadow-md'
                      : 'bg-white border-[#E2E8F0] shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isTop && (
                            <span className="px-2 py-0.5 rounded-full bg-[#DC4C3E] text-white text-[10px] font-extrabold">
                              ★ #1 BEST SMARTMATCH
                            </span>
                          )}
                          {alreadyMine && (
                            <span className="px-2 py-0.5 rounded-full bg-[#3B6EA5] text-white text-[10px] font-extrabold">
                              CLAIMED BY YOU
                            </span>
                          )}
                          {!match.withinRadius && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-300 text-slate-700 text-[10px] font-bold">
                              Outside {currentRadiusKm} km ({match.distanceKm} km)
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              match.categoryMatch && match.storageCompatible
                                ? 'bg-[#DBEAFE] text-[#1E3A5F]'
                                : 'bg-[#FFFBEB] text-[#8A5A0A]'
                            }`}
                          >
                            {match.donation.category}
                          </span>
                        </div>
                        <h4 className="text-sm font-extrabold text-[#1E3A5F] mt-1">
                          {match.donation.foodName}
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          {match.donation.donorName} • {match.donation.donorCity} • {match.distanceKm} km (
                          {match.travelMins} mins) • {match.donation.quantity} {match.donation.unit}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[#DC4C3E]">
                          <Clock className="w-3 h-3" /> Deadline: {match.donation.collectionDeadline}
                        </p>
                      </div>

                      <div
                        className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 ${
                          isTop ? 'bg-[#1E3A5F] text-white' : 'bg-[#DBEAFE] text-[#1E3A5F]'
                        }`}
                      >
                        <span className="text-sm font-black leading-none">{match.totalScore}%</span>
                        <span className="text-[8px] uppercase font-bold mt-0.5">Match</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-[11px] text-slate-700 mb-2.5">
                      <span className="font-bold text-[#1E3A5F]">Why recommended: </span>
                      {match.recommendationReason}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-600 mb-2.5">
                      <span>
                        Your Free Capacity: <strong className="text-[#1E3A5F]">{match.remainingCapacity} units</strong>
                      </span>
                      <button
                        onClick={() =>
                          setExpandedScoreId(isExpanded ? null : match.donation.id)
                        }
                        className="text-[#3B6EA5] font-bold underline cursor-pointer"
                      >
                        {isExpanded ? 'Hide Score Math' : 'Score Breakdown'}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="p-3 rounded-xl bg-[#F8FAFC]/60 space-y-2 mb-3">
                        {match.breakdown.map((b) => (
                          <div key={b.label}>
                            <div className="flex justify-between text-[10px] font-bold text-[#1E3A5F] mb-0.5">
                              <span>{b.label}</span>
                              <span>
                                {b.score} / {b.max} pts
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#3B6EA5] rounded-full"
                                style={{ width: `${(b.score / b.max) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => onViewDonation(match.donation.id)}
                      className="flex-1 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#1E3A5F] text-xs font-bold transition cursor-pointer"
                    >
                      Offer Details
                    </button>
                    <button
                      disabled={!claimable || alreadyMine}
                      onClick={() => onAcceptOffer(match.donation.id)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                        !claimable || alreadyMine
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-[#DC4C3E] hover:bg-[#C43F32] text-white shadow-sm'
                      }`}
                    >
                      {alreadyMine
                        ? 'Claimed ✓'
                        : match.donation.status !== 'Available'
                        ? 'Already Claimed'
                        : 'Claim / Accept Offer'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Claimed offers & distribution — merged from the removed Offers tab */}
          <div className="space-y-2.5 pt-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Scheduled Collections & Distribution ({scheduled.length})
            </h3>

            {scheduled.length === 0 ? (
              <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] text-center">
                <p className="text-[11px] text-slate-500">
                  Offers you claim appear here with their volunteer pickup slot.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {scheduled.map((don) => (
                  <div
                    key={don.id}
                    className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-2"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <h4 className="text-xs font-extrabold text-[#1E3A5F]">{don.foodName}</h4>
                        <p className="text-[11px] text-slate-500">
                          {don.donorName} • {don.scheduledTime || 'Awaiting volunteer pickup slot'}
                        </p>
                      </div>
                      <StatusBadge status={don.status} />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onViewDonation(don.id)}
                        className="flex-1 py-2 rounded-xl bg-[#F8FAFC] text-[#1E3A5F] text-xs font-bold cursor-pointer"
                      >
                        View Details
                      </button>
                      {don.status === 'Scheduled for Pickup' && (
                        <button
                          onClick={() =>
                            onAdvanceStatus(
                              don.id,
                              'Distributed',
                              `Confirmed distributed to beneficiaries by ${org.orgName || 'Organization'}.`
                            )
                          }
                          className="flex-1 py-2 rounded-xl bg-[#3B6EA5] text-white text-xs font-bold cursor-pointer"
                        >
                          Confirm Distributed
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
