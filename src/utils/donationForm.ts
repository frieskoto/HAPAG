import type { Donation, User } from '../types';
import type { DonationSafetyResult } from './foodSafety';
import { getWorkflowError } from './donationWorkflow';

export function toLocalDateTimeInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getEligibleVolunteers(volunteers: User[]): User[] {
  return volunteers.filter(v => v.role === 'volunteer' && v.verified && v.verificationStatus === 'Verified' && !v.suspended && v.available === true);
}

export function getVolunteerTaskError(donation: Donation, volunteer: User | undefined, now: Date = new Date()): string | null {
  if (!volunteer) return 'Sign in as a verified Volunteer to accept pickups.';
  const workflowError = getWorkflowError('take-task', volunteer, donation);
  if (workflowError) return workflowError;
  const pickup = donation.scheduledTime && Number.isFinite(Date.parse(donation.scheduledTime))
    ? new Date(donation.scheduledTime)
    : new Date(now.getTime() + 45 * 60 * 1000);
  const local = toLocalDateTimeInput(pickup);
  const result = validatePickupSchedule({ date: local.slice(0, 10), time: local.slice(11), volunteerId: volunteer.id }, donation, [volunteer], now);
  return result.valid ? null : result.error || 'This pickup is no longer available.';
}

export function validatePickupSchedule(
  input: { date: string; time: string; volunteerId: string },
  donation: Pick<Donation, 'expiryDateTime' | 'collectionDeadline'>,
  volunteers: User[],
  now: Date = new Date()
): DonationSafetyResult {
  const datetime = `${input.date}T${input.time}`;
  const pickup = new Date(datetime);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(datetime) || !Number.isFinite(pickup.getTime()) || toLocalDateTimeInput(pickup) !== datetime || pickup <= now) {
    return { valid: false, error: 'Choose a valid pickup date and time in the future.' };
  }
  const expiry = new Date(donation.expiryDateTime);
  const deadline = new Date(donation.collectionDeadline);
  if (!Number.isFinite(expiry.getTime()) || !Number.isFinite(deadline.getTime())) {
    return { valid: false, error: 'This listing needs a fresh donation with current expiry and collection times before pickup can be scheduled.' };
  }
  if (pickup > expiry || pickup > deadline) {
    return { valid: false, error: 'Pickup must be at or before the collection deadline and food expiry.' };
  }
  if (!getEligibleVolunteers(volunteers).some(v => v.id === input.volunteerId)) {
    return { valid: false, error: 'Choose an available, verified volunteer.' };
  }
  return { valid: true };
}
