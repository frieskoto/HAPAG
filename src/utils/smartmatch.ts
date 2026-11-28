import { ROAD_DISTANCE_MATRIX } from '../data/fixtures';

export function calculateSmartMatches(donation: any, organizations: any[], maxRadiusKm = 10) {
  if (!donation) return [];

  const verifiedOrgs = organizations.filter((u) => u.role === 'organization' && u.verified && !u.suspended);

  const scored = verifiedOrgs.map((org) => {
    const key = `${donation.donorCity}->${org.city}`;
    const route = (ROAD_DISTANCE_MATRIX as Record<string, any>)[key] || { km: 4.5, mins: 18 };
    const distanceKm = route.km;
    const travelMins = route.mins;

    // Hard Eligibility Filters
    const categoryMatch = org.acceptedCategories.includes(donation.category);
    const remainingCapacity = Math.max(0, org.maxCapacity - org.currentLoad);
    const capacitySufficient = remainingCapacity >= donation.quantity;
    const storageCompatible = org.storageFacilities.includes(donation.storageReq);
    const withinRadius = distanceKm <= maxRadiusKm;

    // Transparent Rule-Based Scoring (Total = 100 pts)
    const urgencyScore = org.urgency === 'Urgent' ? 30 : org.urgency === 'Moderate' ? 20 : 8;
    const peopleScore = org.peopleServed >= 250 ? 25 : org.peopleServed >= 120 ? 23 : org.peopleServed >= 50 ? 15 : 7;
    const distanceScore = distanceKm <= 1.5 ? 20 : distanceKm <= 3.5 ? 17 : distanceKm <= 6.0 ? 13 : 8;
    const compatibilityScore = (categoryMatch ? 8 : 0) + (storageCompatible ? 7 : 0);
    const readinessScore = (capacitySufficient ? 6 : 1) + (org.hasTransport ? 4 : 2);

    let totalScore = urgencyScore + peopleScore + distanceScore + compatibilityScore + readinessScore;
    if (!categoryMatch || !storageCompatible || !capacitySufficient) {
      totalScore = Math.min(totalScore, 45);
    }

    const reasons = [];
    if (org.urgency === 'Urgent') reasons.push('High urgency food need');
    if (org.peopleServed >= 100) reasons.push(`Serves ${org.peopleServed} beneficiaries`);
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
