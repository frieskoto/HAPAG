import type { Donation, User } from '../types';

export function getWorkflowError(action: 'post' | 'schedule' | 'take-task' | 'complete', actor: User, donation?: Donation): string | null {
  if (!actor.verified || actor.verificationStatus !== 'Verified' || actor.suspended) return 'A verified, active account is required for this action.';
  if (action === 'post') return actor.role === 'donor' ? null : 'Only Shops can post surplus food.';
  if (!donation) return 'This donation is no longer available.';
  if (action === 'schedule') {
    if (donation.status !== 'Accepted' && donation.status !== 'Scheduled for Pickup') return 'Only an accepted donation can be scheduled.';
    if ((actor.role === 'donor' && donation.donorId === actor.id) || (actor.role === 'organization' && donation.matchedOrgId === actor.id)) return null;
    return 'Only the Shop or the matched Organization can schedule this pickup.';
  }
  if (action === 'take-task') {
    if (actor.role !== 'volunteer' || !actor.available) return 'Go online with a verified Volunteer account to accept pickups.';
    if (!['Accepted', 'Scheduled for Pickup'].includes(donation.status) || !donation.matchedOrgId) return 'This pickup is not available for assignment.';
    if (donation.volunteerId) return 'This pickup has already been assigned.';
    return null;
  }
  if (donation.status !== 'Scheduled for Pickup') return 'Only a scheduled pickup can be marked distributed.';
  if (actor.role === 'organization' && donation.matchedOrgId === actor.id) return null;
  return 'Only the matched Organization can confirm distribution. Volunteers send photo proof instead.';
}
