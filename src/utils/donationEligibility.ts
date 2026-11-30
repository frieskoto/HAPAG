import { ROAD_DISTANCE_MATRIX } from '../data/fixtures';
import { CITY_COORDS } from '../data/locations';
import type { Donation, User } from '../types';

export function getDonationRoute(donation: Donation, org: User): { km: number; mins: number; estimated: boolean } {
  const knownRoute = (ROAD_DISTANCE_MATRIX as Record<string, { km: number; mins: number }>)[`${donation.donorCity}->${org.city}`];
  if (knownRoute) return { ...knownRoute, estimated: false };
  // Missing road routes use city-centre straight-line distance, never an invented road length.
  // City coordinates also follow profile city edits without retaining an old precise location.
  const from = CITY_COORDS[donation.donorCity];
  const to = CITY_COORDS[org.city];
  if (!from || !to) return { km: Infinity, mins: Infinity, estimated: true };
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const a = Math.sin(radians(to[1] - from[1]) / 2) ** 2
    + Math.cos(radians(from[1])) * Math.cos(radians(to[1])) * Math.sin(radians(to[0] - from[0]) / 2) ** 2;
  const km = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
  // Indicative collection planning only: 15 km/h plus five minutes, not live traffic routing.
  return { km, mins: Math.ceil(km * 4 + 5), estimated: true };
}

/** Capacity/load are estimated servings on site; accepted/scheduled offers reserve serving estimates. */
export function getRemainingOrgCapacity(org: User, donations: Donation[] = []): number {
  const capacity = org.maxCapacity ?? 0;
  const load = org.currentLoad ?? 0;
  if (!Number.isFinite(capacity) || !Number.isFinite(load) || capacity <= 0 || load < 0) return 0;
  const reserved = donations
    .filter((donation) => donation.matchedOrgId === org.id && ['Accepted', 'Scheduled for Pickup'].includes(donation.status))
    .reduce((sum, donation) => sum + (Number.isFinite(donation.estimatedServings) && donation.estimatedServings > 0 ? donation.estimatedServings : capacity), 0);
  return Math.max(0, capacity - load - reserved);
}

// Forms and legacy fixtures record Philippine local time without an offset.
function localTimestamp(value: string): number {
  const legacy = value.trim().match(/^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (legacy) {
    const hour = Number(legacy[2]) % 12 + (legacy[4].toUpperCase() === 'PM' ? 12 : 0);
    return Date.parse(`${legacy[1]}T${String(hour).padStart(2, '0')}:${legacy[3]}:00+08:00`);
  }
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(value.trim())) {
    return Date.parse(`${value.trim().replace(' ', 'T')}+08:00`);
  }
  return /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value.trim()) ? Date.parse(value) : Number.NaN;
}

function deadlineTimestamp(donation: Donation): number {
  const deadline = donation.collectionDeadline.trim();
  if (/today|tomorrow/i.test(deadline)) {
    const postingTime = localTimestamp(donation.createdAt);
    const time = deadline.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!Number.isFinite(postingTime) || !time) return Number.NaN;
    const day = new Date(postingTime + (8 + (/tomorrow/i.test(deadline) ? 24 : 0)) * 3600000).toISOString().slice(0, 10);
    return localTimestamp(`${day} ${time[1]}:${time[2]} ${time[3]}`);
  }
  return localTimestamp(deadline);
}

/** Shared by rankings, discovery and the final claim handler. Returns null only when claimable. */
export function getDonationClaimError(
  org: User | null | undefined,
  donation: Donation | undefined,
  radiusKm = 10,
  donations: Donation[] = [],
  now: Date = new Date()
): string | null {
  if (!org || org.role !== 'organization') return 'Sign in as an organization to claim a donation.';
  if (org.suspended) return 'Your organization is suspended and cannot claim donations.';
  if (!org.verified || org.verificationStatus !== 'Verified') return 'Your organization must be verified before claiming donations.';
  if (!donation || !['Available', 'Offered'].includes(donation.status)) return 'This donation is no longer available.';
  if (donation.matchedOrgId) return 'This donation has already been claimed.';
  if (!Number.isFinite(donation.quantity) || donation.quantity <= 0) return 'The donation quantity is invalid.';
  if (!Number.isFinite(donation.estimatedServings) || donation.estimatedServings <= 0) return 'The estimated servings are missing or invalid.';
  const expiry = localTimestamp(donation.expiryDateTime);
  if (!Number.isFinite(expiry)) return 'The expiry time is missing or invalid; this donation cannot be claimed.';
  if (expiry <= now.getTime()) return 'This donation has expired and cannot be claimed.';
  const deadline = deadlineTimestamp(donation);
  if (!Number.isFinite(deadline)) return 'The collection deadline is missing or invalid; this donation cannot be claimed.';
  if (deadline <= now.getTime()) return 'The collection deadline has passed.';
  if (deadline > expiry) return 'The collection deadline must not be after the food expiry time.';
  if (!(org.acceptedCategories ?? []).includes(donation.category)) return 'This food category is not in your accepted categories.';
  if (!(org.storageFacilities ?? []).includes(donation.storageReq)) return `Your organization does not have ${donation.storageReq} storage.`;
  if (getRemainingOrgCapacity(org, donations) < donation.estimatedServings) return 'Not enough free capacity after current inventory and reserved collections (estimated servings).';
  const route = getDonationRoute(donation, org);
  if (!Number.isFinite(route.km) || !Number.isFinite(route.mins)) return 'Distance unavailable for this route; choose a supported city pair.';
  if (!Number.isFinite(radiusKm) || radiusKm <= 0 || route.km > radiusKm) return 'This donation is outside your selected search radius.';
  if (now.getTime() + route.mins * 60000 > Math.min(expiry, deadline)) return 'Estimated travel would miss the safe collection deadline.';
  return null;
}
