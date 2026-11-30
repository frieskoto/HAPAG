import { ROAD_DISTANCE_MATRIX } from '../data/fixtures';
import type { Donation, SmartMatchResult, User } from '../types';
import { getDonationClaimError, getDonationRoute, getRemainingOrgCapacity } from './donationEligibility';

export function calculateSmartMatches(
  donation: Donation | null | undefined,
  organizations: User[],
  maxRadiusKm = 10
): SmartMatchResult[] {
  if (!donation) return [];

  const verifiedOrgs = organizations.filter(
    (u) => u.role === 'organization' && u.verified && !u.suspended
  );

  const scored: SmartMatchResult[] = verifiedOrgs.map((org) => {
    const key = `${donation.donorCity}->${org.city}`;
    const route = (ROAD_DISTANCE_MATRIX as Record<string, { km: number; mins: number }>)[key] || {
      km: 4.5,
      mins: 18,
    };
    const distanceKm = route.km;
    const travelMins = route.mins;

    // Hard Eligibility Filters
    const acceptedCategories = org.acceptedCategories ?? [];
    const storageFacilities = org.storageFacilities ?? [];
    const maxCapacity = org.maxCapacity ?? 0;
    const currentLoad = org.currentLoad ?? 0;
    const urgency = org.urgency ?? 'Low';
    const peopleServed = org.peopleServed ?? 0;

    const categoryMatch = acceptedCategories.includes(donation.category);
    const remainingCapacity = Math.max(0, maxCapacity - currentLoad);
    const capacitySufficient = Number.isFinite(donation.estimatedServings) && donation.estimatedServings > 0 && remainingCapacity >= donation.estimatedServings;
    const storageCompatible = storageFacilities.includes(donation.storageReq);
    const withinRadius = distanceKm <= maxRadiusKm;

    // Transparent Rule-Based Scoring (Total = 100 pts)
    const urgencyScore = urgency === 'Urgent' ? 30 : urgency === 'Moderate' ? 20 : 8;
    const peopleScore = peopleServed >= 250 ? 25 : peopleServed >= 120 ? 23 : peopleServed >= 50 ? 15 : 7;
    const distanceScore = distanceKm <= 1.5 ? 20 : distanceKm <= 3.5 ? 17 : distanceKm <= 6.0 ? 13 : 8;
    const compatibilityScore = (categoryMatch ? 8 : 0) + (storageCompatible ? 7 : 0);
    const readinessScore = (capacitySufficient ? 6 : 1) + (org.hasTransport ? 4 : 2);

    let totalScore = urgencyScore + peopleScore + distanceScore + compatibilityScore + readinessScore;
    if (!categoryMatch || !storageCompatible || !capacitySufficient) {
      totalScore = Math.min(totalScore, 45);
    }

    const reasons: string[] = [];
    if (urgency === 'Urgent') reasons.push('High urgency food need');
    if (peopleServed >= 100) reasons.push(`Serves ${peopleServed} beneficiaries`);
    if (storageCompatible && categoryMatch) reasons.push(`${donation.storageReq} storage & category fit`);
    if (distanceKm <= 2.0) reasons.push(`Very close (${distanceKm} km)`);
    else reasons.push(`${distanceKm} km (${travelMins} mins travel)`);
    if (!capacitySufficient) reasons.push(`Low remaining capacity (${remainingCapacity} max)`);

    return {
      org,
      distanceKm,
      travelMins,
      remainingCapacity,
      categoryMatch,
      storageCompatible,
      capacitySufficient,
      withinRadius,
      totalScore: Math.min(99, totalScore),
      breakdown: {
        urgency: { score: urgencyScore, max: 30, label: 'Urgency of Need' },
        people: { score: peopleScore, max: 25, label: 'People Served' },
        distance: { score: distanceScore, max: 20, label: 'Distance & Travel Time' },
        compatibility: { score: compatibilityScore, max: 15, label: 'Category & Storage Fit' },
        readiness: { score: readinessScore, max: 10, label: 'Capacity & Collection Readiness' },
      },
      recommendationReason: reasons.join(' • '),
    };
  });

  return scored.sort((a, b) => {
    if (a.withinRadius !== b.withinRadius) return a.withinRadius ? -1 : 1;
    return b.totalScore - a.totalScore;
  });
}

export interface DonationMatchBreakdownItem {
  score: number;
  max: number;
  label: string;
}

export interface DonationMatchResult {
  distanceEstimated: boolean;
  claimable: boolean;
  claimError: string | null;
  donation: Donation;
  distanceKm: number;
  travelMins: number;
  remainingCapacity: number;
  categoryMatch: boolean;
  storageCompatible: boolean;
  capacitySufficient: boolean;
  withinRadius: boolean;
  totalScore: number;
  breakdown: DonationMatchBreakdownItem[];
  recommendationReason: string;
}

/**
 * Organization-side SmartMatch: ranks the Shop offers on the board against the
 * signed-in organization's storage, capacity, transport and distance.
 * The organization — not the Shop — decides which offer to claim.
 */
export function calculateDonationMatches(
  org: User | null | undefined,
  donations: Donation[],
  maxRadiusKm = 10,
  now: Date = new Date()
): DonationMatchResult[] {
  if (!org) return [];

  const acceptedCategories = org.acceptedCategories ?? [];
  const storageFacilities = org.storageFacilities ?? [];
  const remainingCapacity = getRemainingOrgCapacity(org, donations);

  const scored: DonationMatchResult[] = donations.filter((donation) => ['Available', 'Offered'].includes(donation.status)).map((donation) => {
    const route = getDonationRoute(donation, org);
    const distanceKm = route.km;
    const travelMins = route.mins;

    // Hard eligibility filters
    const categoryMatch = acceptedCategories.includes(donation.category);
    const storageCompatible = storageFacilities.includes(donation.storageReq);
    const capacitySufficient = Number.isFinite(donation.estimatedServings) && donation.estimatedServings > 0 && remainingCapacity >= donation.estimatedServings;
    const withinRadius = distanceKm <= maxRadiusKm;

    // Transparent rule-based scoring (Total = 100 pts)
    const categoryScore = categoryMatch ? 25 : 0;
    const storageScore = storageCompatible ? 20 : 0;
    const capacityScore = capacitySufficient ? 20 : 5;
    const distanceScore = distanceKm <= 1.5 ? 20 : distanceKm <= 3.5 ? 17 : distanceKm <= 6.0 ? 13 : 8;
    const deadlineToday = /today/i.test(donation.collectionDeadline || '');
    const readinessScore = (org.hasTransport ? 9 : 4) + (deadlineToday ? 6 : 3);

    let totalScore =
      categoryScore + storageScore + capacityScore + distanceScore + readinessScore;
    if (!categoryMatch || !storageCompatible || !capacitySufficient) {
      totalScore = Math.min(totalScore, 45);
    }

    const reasons: string[] = [];
    if (categoryMatch && storageCompatible) {
      reasons.push(`${donation.category} fits your ${donation.storageReq} storage`);
    }
    if (capacitySufficient) {
      reasons.push(`Fits your free capacity of ${remainingCapacity} estimated servings`);
    } else {
      reasons.push(`Exceeds your free capacity (${remainingCapacity} estimated servings)`);
    }
    if (!Number.isFinite(distanceKm)) reasons.push('Distance unavailable for this route');
    else reasons.push(`Approx. ${distanceKm} km${route.estimated ? ' straight-line' : ''} (${travelMins} min estimate)`);

    const claimError = getDonationClaimError(org, donation, maxRadiusKm, donations, now);
    return {
      distanceEstimated: route.estimated,
      claimError,
      claimable: claimError === null,
      donation,
      distanceKm,
      travelMins,
      remainingCapacity,
      categoryMatch,
      storageCompatible,
      capacitySufficient,
      withinRadius,
      totalScore: Math.min(99, totalScore),
      breakdown: [
        { score: categoryScore, max: 25, label: 'Category Match' },
        { score: storageScore, max: 20, label: 'Storage Compatibility' },
        { score: capacityScore, max: 20, label: 'Capacity Fit' },
        { score: distanceScore, max: 20, label: 'Distance & Travel Time' },
        { score: readinessScore, max: 15, label: 'Pickup Readiness & Deadline' },
      ],
      recommendationReason: reasons.join(' • '),
    };
  });

  return scored.sort((a, b) => {
    if (a.claimable !== b.claimable) return a.claimable ? -1 : 1;
    if (a.withinRadius !== b.withinRadius) return a.withinRadius ? -1 : 1;
    return b.totalScore - a.totalScore;
  });
}
