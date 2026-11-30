import type { Donation, User, VolunteerTask } from '../types';
import { getVolunteerTaskError } from './donationForm';
import { isVolunteerTaskAwaitingSignOff } from './volunteerTasks';

export interface VolunteerStats {
  /** Seeded historical deliveries plus live completed tasks and donations. */
  completed: number;
  /** Assigned pickups currently on the volunteer's route. */
  active: number;
  /** Delivery photos waiting for the organization to sign off. */
  awaitingSignOff: number;
  /** Claimable pickups the volunteer can accept right now. */
  openPickups: number;
}

/**
 * Volunteer numbers are never stored on the account: they are recomputed from
 * the current donations and organization tasks every time they are displayed.
 */
export function getVolunteerStats(
  volunteer: User,
  donations: Donation[],
  tasks: VolunteerTask[]
): VolunteerStats {
  const assignedTasks = tasks.filter((task) => task.volunteerId === volunteer.id);
  const linkedDonationIds = new Set(
    assignedTasks
      .filter((task) => task.status !== 'Cancelled')
      .map((task) => task.donationId)
      .filter((id): id is string => Boolean(id))
  );

  const activeTasks = assignedTasks.filter((task) => ['Assigned', 'PickedUp'].includes(task.status)).length;
  const activeDonations = donations.filter(
    (donation) =>
      donation.volunteerId === volunteer.id &&
      ['Accepted', 'Scheduled for Pickup'].includes(donation.status) &&
      !linkedDonationIds.has(donation.id)
  ).length;

  const completedTasks = assignedTasks.filter((task) => task.status === 'Completed').length;
  const completedDonations = donations.filter(
    (donation) =>
      donation.volunteerId === volunteer.id &&
      donation.status === 'Distributed' &&
      !linkedDonationIds.has(donation.id)
  ).length;

  const awaitingSignOff = assignedTasks.filter(isVolunteerTaskAwaitingSignOff).length;

  const openPickups = donations.filter(
    (donation) =>
      !linkedDonationIds.has(donation.id) &&
      !donation.volunteerId &&
      !getVolunteerTaskError(donation, volunteer)
  ).length;

  return {
    completed: (volunteer.completedDeliveries ?? 0) + completedTasks + completedDonations,
    active: activeTasks + activeDonations,
    awaitingSignOff,
    openPickups,
  };
}
