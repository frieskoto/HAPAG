import { describe, it, expect } from 'vitest';
import { calculateDonationMatches, calculateSmartMatches } from '../smartmatch';
import type { Donation, User } from '../../types';

const baseDonation: Donation = {
  id: 'don-1',
  refNumber: 'HPG-2026-0001',
  donorId: 'donor-1',
  donorName: 'Panaderya ni Aling Nena',
  donorCity: 'Makati',
  approxLocation: 'Makati',
  exactPickupAddress: '123 Makati Ave',
  foodName: 'Assorted Bread',
  category: 'Bread and Bakery',
  description: 'Freshly baked',
  quantity: 50,
  unit: 'pcs',
  estimatedServings: 50,
  estimatedValuePhp: 1500,
  imagePreset: 'bread',
  prepDateTime: '2026-11-29T06:00',
  expiryDateTime: '2026-11-30T18:00',
  collectionDeadline: 'Today, 6:00 PM',
  storageReq: 'Ambient',
  allergens: ['Gluten / Wheat'],
  pickupWindow: '2:00 PM - 5:00 PM',
  instructions: 'Call on arrival',
  status: 'Available',
  matchedOrgId: null,
  matchedOrgName: null,
  volunteerId: null,
  volunteerName: null,
  scheduledTime: null,
  createdAt: '2026-11-29T07:00',
  timeline: [],
};

const makeOrg = (overrides: Partial<User>): User => ({
  id: 'org-1',
  role: 'organization',
  name: 'Rep',
  orgName: 'Test Org',
  email: 'org@example.com',
  phone: '+63 917 000 0000',
  city: 'Pasay',
  verified: true,
  verificationStatus: 'Verified',
  joinedDate: '2026-01-01',
  suspended: false,
  urgency: 'Urgent',
  peopleServed: 200,
  maxCapacity: 200,
  currentLoad: 50,
  acceptedCategories: ['Bread and Bakery'],
  storageFacilities: ['Ambient'],
  hasTransport: true,
  ...overrides,
});

describe('calculateSmartMatches', () => {
  it('marks a category-incompatible offer as unclaimable, even when it is nearby', () => {
    const [match] = calculateDonationMatches(makeOrg({ acceptedCategories: ['Canned Goods'] }), [baseDonation]);
    expect(match).toMatchObject({ claimable: false, claimError: expect.stringMatching(/expired|deadline|category/i) });
  });
  it('returns empty array when donation is null', () => {
    expect(calculateSmartMatches(null, [makeOrg({})])).toEqual([]);
  });

  it('excludes unverified and suspended organizations', () => {
    const orgs = [
      makeOrg({ id: 'verified-1', verified: true, suspended: false }),
      makeOrg({ id: 'unverified-1', verified: false, suspended: false }),
      makeOrg({ id: 'suspended-1', verified: true, suspended: true }),
    ];
    const results = calculateSmartMatches(baseDonation, orgs);
    expect(results.map((r) => r.org.id)).toEqual(['verified-1']);
  });

  it('caps totalScore at 45 when storage, category, or capacity is incompatible', () => {
    const incompatible = makeOrg({
      id: 'incompat',
      storageFacilities: ['Frozen'],
    });
    const [result] = calculateSmartMatches(baseDonation, [incompatible]);
    expect(result.storageCompatible).toBe(false);
    expect(result.totalScore).toBeLessThanOrEqual(45);
  });

  it('prioritizes within-radius matches over out-of-radius matches and sorts by score descending', () => {
    const farHighUrgency = makeOrg({
      id: 'far-org',
      city: 'Quezon City', // > 3 km
      urgency: 'Urgent',
      peopleServed: 300,
    });
    const nearModerate = makeOrg({
      id: 'near-org',
      city: 'Makati', // <= 1.5 km
      urgency: 'Moderate',
      peopleServed: 150,
    });
    const results = calculateSmartMatches(baseDonation, [farHighUrgency, nearModerate], 3);
    expect(results[0].org.id).toBe('near-org');
    expect(results[0].withinRadius).toBe(true);
    expect(results[1].withinRadius).toBe(false);
  });
});
