import { useState, useMemo, type Dispatch, type SetStateAction } from 'react';
import { Compass, MapPin, Clock } from 'lucide-react';
import { calculateDonationMatches } from '../../utils/smartmatch';
import { MapView, getCityCoords } from '../../components';
import type { Donation, User } from '../../types';

interface SmartMatchScreenProps {
  org: User | undefined;
  donations: Donation[];
  radiusSteps: number[];
  currentRadiusIndex: number;
  setCurrentRadiusIndex: Dispatch<SetStateAction<number>>;
  onAcceptOffer: (donationId: string) => void;
  onViewDonation: (donationId: string) => void;
}

export function SmartMatchScreen({
  org,
  donations,
  radiusSteps,
  currentRadiusIndex,
  setCurrentRadiusIndex,
  onAcceptOffer,
  onViewDonation,
}: SmartMatchScreenProps) {
  const lastStepIndex = Math.max(0, radiusSteps.length - 1);
  const activeStepIndex = Math.min(currentRadiusIndex, lastStepIndex);
  const currentRadiusKm = radiusSteps[activeStepIndex] || 10;

  const matches = useMemo(
    () => calculateDonationMatches(org, donations, currentRadiusKm),
    [org, donations, currentRadiusKm]
  );

  const [expandedScoreId, setExpandedScoreId] = useState<string | null>(null);

  if (!org) {
    return (
      <div className="surface p-6 text-center">
        <p className="text-xs font-bold text-[#1E3A5F]">Sign in as an organization to use SmartMatch.</p>
      </div>
    );
  }

  const eligibleMatches = matches.filter((m) => m.claimable);
  const mapCenter: [number, number] =
    org.lat && org.lng ? [org.lng, org.lat] : getCityCoords(org.city);
  const mapZoom = activeStepIndex === 0 ? 13 : activeStepIndex === 1 ? 12 : 11;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-1.5">
          <Compass className="w-4 h-4" />
          <h2 className="text-lg font-semibold text-[#1E3A5F]">SmartMatch</h2>
        </div>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
          Every Shop offer is broadcast to all verified organizations. SmartMatch ranks them for{' '}
          <span className="font-bold">your storage, capacity, distance & deadline</span>—your organization decides what to claim.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] xl:items-start">
        {/* Map panel: first on mobile, right-hand column on desktop */}
        <div className="surface min-w-0 order-1 space-y-3 p-3.5 xl:order-2 xl:sticky xl:top-4 xl:self-start">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="text-xs font-extrabold text-[#1E3A5F] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Offers near {org.city}
            </span>
          </div>

          <div className="rounded-xl bg-[#EFF6FF] p-3 text-[#1E3A5F]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="flex items-center gap-1.5 text-xs font-bold">
                <Compass className="w-4 h-4" /> Search radius
              </span>
              <span className="num px-2 py-0.5 rounded-full bg-[#DBEAFE] text-xs font-semibold">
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
              className="w-full h-1.5 cursor-pointer accent-[#1E3A5F]"
            />
            <div className="num mt-1 flex justify-between text-xs font-medium text-[#1E3A5F]">
              {radiusSteps.map((km) => (
                <span key={km}>{km} km</span>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#3B6EA5] leading-relaxed">
              Drag to widen the radius when your transport and storage allow.
            </p>
          </div>

          <div className="w-full min-w-0 h-[clamp(220px,36dvh,360px)] xl:h-[clamp(320px,calc(100dvh-340px),640px)] rounded-xl overflow-hidden border border-[#E2E8F0]">
            <MapView
              center={mapCenter}
              zoom={mapZoom}
              items={[
                {
                  id: org.id,
                  lng: mapCenter[0],
                  lat: mapCenter[1],
                  name: org.orgName || org.name,
                  subtitle: `${org.city}, serves ${org.peopleServed ?? 0}, ${org.urgency ?? 'Moderate'} need`,
                  type: 'organization' as const,
                  urgency: (org.urgency as 'Urgent' | 'Moderate' | 'Low' | undefined) ?? 'Moderate',
                },
                ...eligibleMatches.map((m) => ({
                  id: m.donation.id,
                  lng: getCityCoords(m.donation.donorCity)[0],
                  lat: getCityCoords(m.donation.donorCity)[1],
                  name: m.donation.donorName,
                  subtitle: `${m.donation.foodName}, ${m.donation.quantity} ${m.donation.unit}, approx. ${m.distanceKm} km (${m.travelMins} min estimate)`,
                  type: 'donation' as const,
                })),
              ]}
              radiusKm={currentRadiusKm}
              radiusCenter={mapCenter}
            />
          </div>
        </div>

        {/* Ranked Shop offers */}
        <div className="min-w-0 order-2 space-y-2.5 xl:order-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#1E3A5F]">
              Claimable Shop offers ({eligibleMatches.length})
            </h3>
            <span className="text-xs text-slate-500">
              {(org.acceptedCategories ?? []).length} categories accepted
            </span>
          </div>

          {matches.length === 0 && (
            <div className="surface p-6 text-center">
              <p className="text-xs font-bold text-[#1E3A5F]">No Shop offers on the board right now.</p>
              <p className="text-xs text-slate-500 mt-1">
                New offers are broadcast to all verified organizations as soon as a Shop posts.
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            {matches.map((match, idx) => {
              const isTop = idx === 0 && match.claimable;
              const isExpanded = expandedScoreId === match.donation.id;
              const alreadyMine = match.donation.matchedOrgId === org.id;
              const claimable = match.claimable;

              return (
                <div
                  key={match.donation.id}
                  className={`surface min-w-0 p-4 transition flex flex-col justify-between ${
                    !match.withinRadius
                      ? 'bg-slate-100/70 border-slate-200'
                      : alreadyMine
                      ? 'border-[#3B6EA5]'
                      : isTop
                      ? 'border-[#1E3A5F]'
                      : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div className="min-w-0 flex-1 basis-44">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isTop && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E59F1C] text-[#16304F] text-xs font-semibold">
                              Best match
                            </span>
                          )}
                          {alreadyMine && (
                            <span className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A5F] text-xs font-semibold">
                              Claimed by you
                            </span>
                          )}
                          {!match.withinRadius && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-xs font-medium">
                              {Number.isFinite(match.distanceKm) ? `Outside ${currentRadiusKm} km (approx. ${match.distanceKm} km)` : 'Distance unavailable'}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              match.categoryMatch && match.storageCompatible
                                ? 'bg-[#DBEAFE] text-[#1E3A5F]'
                                : 'bg-[#FFFBEB] text-[#8A5A0A]'
                            }`}
                          >
                            {match.donation.category}
                          </span>
                        </div>
                        <h4 className="break-words text-sm font-semibold text-[#1E3A5F] mt-2">
                          {match.donation.foodName}
                        </h4>
                        <p className="mt-1 text-xs text-slate-600">{match.donation.donorName}</p>
                        <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-600">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          {match.donation.donorCity}: {Number.isFinite(match.distanceKm) ? `approx. ${match.distanceKm} km${match.distanceEstimated ? ' straight-line' : ''} (${match.travelMins} min estimate)` : 'distance unavailable'}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          Quantity: {match.donation.quantity} {match.donation.unit}
                        </p>
                        <p className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[var(--warning)]">
                          <Clock className="mt-0.5 w-3.5 h-3.5 shrink-0" /> Collect by {match.donation.collectionDeadline}
                        </p>
                      </div>

                      <div
                        className={`min-w-14 min-h-14 px-2 py-2 rounded-xl flex flex-col items-center justify-center shrink-0 ${
                          isTop ? 'bg-[#1E3A5F] text-white' : 'bg-[#DBEAFE] text-[#1E3A5F]'
                        }`}
                      >
                        <span className="num text-base font-semibold leading-none">{match.totalScore}%</span>
                        <span className="text-xs font-medium mt-0.5">Match</span>
                      </div>
                    </div>

                    <div className={`text-xs leading-relaxed mb-3 ${claimable ? 'text-slate-600' : 'text-[var(--danger)]'}`}>
                      <span className="font-semibold">{claimable ? 'Why recommended: ' : 'Cannot claim: '}</span>
                      {match.claimError ?? match.recommendationReason}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 mb-3">
                      <span>
                        Free capacity: <strong className="num text-[#1E3A5F]">{match.remainingCapacity} estimated servings</strong>
                      </span>
                      <button
                        onClick={() =>
                          setExpandedScoreId(isExpanded ? null : match.donation.id)
                        }
                        className="min-h-11 text-[#3B6EA5] font-bold underline cursor-pointer"
                      >
                        {isExpanded ? 'Hide score breakdown' : 'Score breakdown'}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="p-3 rounded-xl bg-[#F8FAFC]/60 space-y-2 mb-3">
                        {match.breakdown.map((b) => (
                          <div key={b.label}>
                            <div className="flex justify-between gap-2 text-xs font-medium text-[#1E3A5F] mb-1">
                              <span>{b.label}</span>
                              <span className="num shrink-0">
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

                  <div className="perf pt-3">
                    <button
                      disabled={!claimable || alreadyMine}
                      onClick={() => onAcceptOffer(match.donation.id)}
                      className={`w-full text-xs ${
                        !claimable || alreadyMine
                          ? 'min-h-11 px-3 py-2 rounded-xl bg-slate-200 text-slate-600 font-bold cursor-not-allowed'
                          : 'btn-success'
                      }`}
                    >
                      {alreadyMine
                        ? 'Claimed'
                        : !claimable
                        ? 'Unavailable to claim'
                        : 'Claim & open task'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs leading-relaxed text-slate-600">
            Offers you claim move to <strong>Discover → Your tasks</strong>, where their pickup schedule and distribution sign-off live.
          </p>
        </div>
      </div>
    </div>
  );
}
