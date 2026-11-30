import { describe, it, expect } from 'vitest';
import { getEligibleVolunteers, getVolunteerTaskError, toLocalDateTimeInput, validatePickupSchedule } from '../donationForm';
import type { Donation, User } from '../../types';

const now = new Date('2026-12-03T10:00');
const donation = { expiryDateTime: '2026-12-03T18:00', collectionDeadline: '2026-12-03T16:00' };
const volunteer = { id: 'v1', role: 'volunteer', verified: true, verificationStatus: 'Verified', suspended: false, available: true } as User;

describe('donation form dates and scheduling', () => {
  it('formats a datetime input using local calendar components', () => {
    expect(toLocalDateTimeInput(new Date(2027, 0, 2, 9, 5))).toBe('2027-01-02T09:05');
  });

  it('only offers available, verified, unsuspended volunteers', () => {
    expect(getEligibleVolunteers([volunteer, { ...volunteer, id: 'busy', available: false }, { ...volunteer, id: 'pending', verified: false }, { ...volunteer, id: 'suspended', suspended: true }, { ...volunteer, id: 'shop', role: 'donor' }]).map(v => v.id)).toEqual(['v1']);
  });

  it.each([
    { date: '', time: '12:00', volunteerId: 'v1' },
    { date: '2026-12-03', time: '', volunteerId: 'v1' },
    { date: '2026-12-03', time: '09:00', volunteerId: 'v1' },
    { date: '2026-12-03', time: '17:00', volunteerId: 'v1' },
    { date: '2026-12-03', time: '12:00', volunteerId: 'missing' },
    { date: '2026-02-31', time: '12:00', volunteerId: 'v1' },
  ])('rejects an unsafe or incomplete schedule %j', input => {
    expect(validatePickupSchedule(input, donation, [volunteer], now).valid).toBe(false);
  });

  it('does not fall back to a volunteer who is unavailable', () => {
    expect(validatePickupSchedule({ date: '2026-12-03', time: '12:00', volunteerId: 'v1' }, donation, [{ ...volunteer, available: false }], now).valid).toBe(false);
  });

  it('requires a valid collection deadline instead of guessing legacy text', () => {
    expect(validatePickupSchedule({ date: '2026-12-03', time: '12:00', volunteerId: 'v1' }, { ...donation, collectionDeadline: '6 PM Today' }, [volunteer], now).valid).toBe(false);
  });

  it('accepts a future pickup exactly at the collection deadline', () => {
    expect(validatePickupSchedule({ date: '2026-12-03', time: '16:00', volunteerId: 'v1' }, donation, [volunteer], now)).toEqual({ valid: true });
  });

  const task = { ...donation, status: 'Accepted', matchedOrgId: 'org1', volunteerId: null } as Donation;

  it('does not offer unclaimed donations as volunteer tasks', () => {
    expect(getVolunteerTaskError({ ...task, status: 'Available', matchedOrgId: null }, volunteer, now)).toMatch(/not available/i);
  });

  it.each([{ available: false }, { verified: false }, { suspended: true }, { verificationStatus: 'Pending' }])('disables task acceptance for an ineligible volunteer %j', changes => {
    expect(getVolunteerTaskError(task, { ...volunteer, ...changes }, now)).toBeTruthy();
  });

  it('blocks tasks already assigned to another rider', () => {
    expect(getVolunteerTaskError({ ...task, volunteerId: 'other' }, volunteer, now)).toMatch(/already.*assigned/i);
  });

  it('blocks tasks whose deadline cannot accommodate the default pickup', () => {
    expect(getVolunteerTaskError({ ...task, collectionDeadline: '2026-12-03T10:30' }, volunteer, now)).toMatch(/deadline/i);
  });

  it('allows a claimed donation that this online volunteer can collect safely', () => {
    expect(getVolunteerTaskError(task, volunteer, now)).toBeNull();
  });
});
