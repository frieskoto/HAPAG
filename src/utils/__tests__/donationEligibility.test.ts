import { describe, expect, it } from 'vitest';
import { getDonationClaimError, getDonationRoute, getRemainingOrgCapacity } from '../donationEligibility';
import { calculateDonationMatches } from '../smartmatch';
import { INITIAL_DONATIONS, INITIAL_USERS } from '../../data/fixtures';
import type { Donation, User } from '../../types';

const now = new Date('2026-11-30T12:00:00+08:00');
const offer = (updates: Partial<Donation> = {}): Donation => ({
  ...INITIAL_DONATIONS[0], id: 'offer', donorCity: 'Makati', quantity: 40, estimatedServings: 40,
  status: 'Available', matchedOrgId: null, category: 'Bread and Bakery', storageReq: 'Ambient',
  createdAt: '2026-11-30T09:00', expiryDateTime: '2026-11-30T20:00',
  collectionDeadline: '2026-11-30T18:00', ...updates,
});
const organization = (updates: Partial<User> = {}): User => ({
  ...INITIAL_USERS.find((user) => user.role === 'organization')!, id: 'org', role: 'organization',
  verified: true, verificationStatus: 'Verified', suspended: false, city: 'Makati',
  maxCapacity: 100, currentLoad: 20, acceptedCategories: ['Bread and Bakery'],
  storageFacilities: ['Ambient'], ...updates,
});

describe('donation claim eligibility', () => {
  it('allows a verified compatible organization to claim an open, fresh donation', () => {
    expect(getDonationClaimError(organization(), offer(), 10, [], now)).toBeNull();
  });
  it.each([
    [{ verified: false }, /verified/i], [{ suspended: true }, /suspended/i],
    [{ role: 'donor' }, /organization/i], [{ verificationStatus: 'Rejected' }, /verified/i],
  ])('blocks ineligible account %j', (updates, error) => {
    expect(getDonationClaimError(organization(updates), offer(), 10, [], now)).toMatch(error);
  });
  it.each(['Accepted', 'Scheduled for Pickup', 'Distributed', 'Cancelled'])('blocks a %s donation', (status) => {
    expect(getDonationClaimError(organization(), offer({ status }), 10, [], now)).toMatch(/available|claimed/i);
  });
  it('allows legacy broadcast Offered records when they are not reserved', () => {
    expect(getDonationClaimError(organization(), offer({ status: 'Offered' }), 10, [], now)).toBeNull();
  });
  it('blocks a reserved offer even if its status is still Available', () => {
    expect(getDonationClaimError(organization(), offer({ matchedOrgId: 'someone' }), 10, [], now)).toMatch(/claimed/i);
  });
  it.each([
    [{ expiryDateTime: '2026-11-30T11:00' }, /expired/i],
    [{ collectionDeadline: '2026-11-30T11:00' }, /deadline/i],
    [{ expiryDateTime: 'invalid' }, /expiry/i],
    [{ collectionDeadline: 'unknown' }, /deadline/i],
    [{ quantity: Number.NaN }, /quantity/i],
    [{ estimatedServings: Number.NaN }, /servings/i],
    [{ estimatedServings: 0 }, /servings/i],
  ])('blocks unsafe donation %j', (updates, error) => {
    expect(getDonationClaimError(organization(), offer(updates), 10, [], now)).toMatch(error);
  });
  it('anchors Today to the posting date instead of allowing an old deadline to slide forward', () => {
    const donation = offer({ createdAt: '2026-11-29 01:05 PM', collectionDeadline: '6:00 PM Today' });
    expect(getDonationClaimError(organization(), donation, 10, [], now)).toMatch(/deadline/i);
  });
  it('parses legacy fixture expiry in Philippine local time', () => {
    const donation = offer({ expiryDateTime: '2026-11-30 11:00 AM' });
    expect(getDonationClaimError(organization(), donation, 10, [], now)).toMatch(/expired/i);
  });
  it.each([
    [{ acceptedCategories: ['Canned Goods'] }, /category/i],
    [{ storageFacilities: ['Frozen'] }, /storage/i],
    [{ currentLoad: 80 }, /capacity/i],
    [{ maxCapacity: Number.NaN }, /capacity/i],
  ])('blocks incompatible organization %j', (updates, error) => {
    expect(getDonationClaimError(organization(updates), offer(), 10, [], now)).toMatch(error);
  });
  it('enforces the selected radius', () => {
    expect(getDonationClaimError(organization({ city: 'Pasay' }), offer(), 3, [], now)).toMatch(/radius/i);
  });
  it('does not invent a nearby route for an unknown or unsupported city pair', () => {
    expect(getDonationClaimError(organization({ city: 'Cebu City' }), offer(), 10, [], now)).toMatch(/distance unavailable/i);
  });
  it('estimates a missing Metro Manila route from city coordinates instead of defaulting to 4.5 km', () => {
    const route = getDonationRoute(offer(), organization({ city: 'Quezon City', lat: undefined, lng: undefined }));
    expect(route.km).toBeGreaterThan(12);
    expect(route.km).toBeLessThan(16);
    expect(route).toMatchObject({ estimated: true });
    expect(getDonationClaimError(organization({ city: 'Quezon City', lat: undefined, lng: undefined }), offer(), 10, [], now)).toMatch(/radius/i);
  });
  it('allows a nearby supported city with an explicitly approximate coordinate route', () => {
    const route = getDonationRoute(offer(), organization({ city: 'San Juan', lat: undefined, lng: undefined }));
    expect(route.km).toBeGreaterThan(5);
    expect(route.km).toBeLessThan(7);
    expect(getDonationClaimError(organization({ city: 'San Juan', lat: undefined, lng: undefined }), offer(), 10, [], now)).toBeNull();
  });
  it('expires at the exact Philippine deadline independent of execution timezone', () => {
    expect(getDonationClaimError(organization(), offer(), 10, [], new Date('2026-11-30T10:00:00Z'))).toMatch(/deadline/i);
  });
  it('handles Tomorrow across a Philippine midnight boundary using the posting date', () => {
    const donation = offer({ createdAt: '2026-11-29T23:30', collectionDeadline: '12:30 PM Tomorrow' });
    expect(getDonationClaimError(organization(), donation, 10, [], now)).toBeNull();
    expect(getDonationClaimError(organization(), donation, 10, [], new Date('2026-11-30T12:30:00+08:00'))).toMatch(/deadline/i);
  });
  it('blocks a collection deadline that occurs after food expiry', () => {
    expect(getDonationClaimError(organization(), offer({ expiryDateTime: '2026-11-30T17:00' }), 10, [], now)).toMatch(/deadline.*expiry/i);
  });
  it('blocks a donation when estimated travel would arrive after its safe collection deadline', () => {
    expect(getDonationClaimError(organization(), offer({ collectionDeadline: '2026-11-30T12:05' }), 10, [], now)).toMatch(/travel.*deadline/i);
    expect(getDonationClaimError(organization(), offer({ collectionDeadline: '2026-11-30T12:06' }), 10, [], now)).toBeNull();
  });
  it('reserves capacity for accepted and scheduled donations, excluding completed or other organizations', () => {
    const reservations = [
      offer({ id: 'a', matchedOrgId: 'org', status: 'Accepted', quantity: 25, estimatedServings: 25 }),
      offer({ id: 'b', matchedOrgId: 'org', status: 'Scheduled for Pickup', quantity: 20, estimatedServings: 20 }),
      offer({ id: 'c', matchedOrgId: 'org', status: 'Distributed', quantity: 60 }),
      offer({ id: 'd', matchedOrgId: 'another', status: 'Accepted', quantity: 70 }),
    ];
    expect(getRemainingOrgCapacity(organization(), reservations)).toBe(35);
    expect(getDonationClaimError(organization(), offer(), 10, reservations, now)).toMatch(/capacity/i);
  });
  it('uses serving estimates consistently when quantity units change between kilograms and pieces', () => {
    expect(getDonationClaimError(organization(), offer({ quantity: 500, unit: 'pieces', estimatedServings: 40 }), 10, [], now)).toBeNull();
    expect(getDonationClaimError(organization(), offer({ quantity: 4, unit: 'kg', estimatedServings: 90 }), 10, [], now)).toMatch(/capacity/i);
  });
  it('ranks claimable offers first and provides the same blocking reason as claim enforcement', () => {
    const incompatible = offer({ id: 'incompatible', category: 'Dairy Products' });
    const expired = offer({ id: 'expired', expiryDateTime: '2026-11-29T20:00' });
    const compatible = offer({ id: 'compatible', donorCity: 'Taguig' });
    const result = calculateDonationMatches(organization(), [incompatible, expired, compatible], 10, now);
    expect(result[0].donation.id).toBe('compatible');
    expect(result[0]).toMatchObject({ claimable: true, claimError: null });
    expect(result.find((match) => match.donation.id === 'expired')).toMatchObject({ claimable: false, claimError: expect.stringMatching(/expired/i) });
  });
});
