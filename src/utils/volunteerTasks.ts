import type { Donation, User, VolunteerTask } from '../types';

/** An organization task is one of the org's active donations, picked instead of typed in. */
export interface ActiveVolunteerTask {
  donationId: string;
  refNumber: string;
  title: string;
  kind: string;
  dueDateTime: string;
  donorName: string;
  location: string;
}

export interface VolunteerTaskDraft {
  volunteerId: string;
  donationId: string;
  notes: string;
}

/** Volunteers are only part of an organization's team when they joined that organization's account. */
export function getJoinedOrgVolunteers(users: User[], orgId: string): User[] {
  if (!orgId) return [];
  return users.filter((user) => user.role === 'volunteer' && user.volunteerOrgId === orgId);
}

/** Joined volunteers who are verified, active and online can receive organization tasks. */
export function getAssignableVolunteers(users: User[], orgId: string): User[] {
  return getJoinedOrgVolunteers(users, orgId).filter(
    (user) => user.verified && user.verificationStatus === 'Verified' && !user.suspended && user.available === true
  );
}

export function getVolunteerAssignmentError(users: User[], orgId: string, volunteerId: string): string | null {
  const volunteer = users.find((user) => user.id === volunteerId);
  if (!volunteer || volunteer.role !== 'volunteer') return 'Choose a volunteer from your team.';
  if (volunteer.volunteerOrgId !== orgId) return 'Only volunteers who joined your organization can be assigned tasks.';
  if (volunteer.suspended) return 'This volunteer account is suspended and cannot receive tasks.';
  if (!volunteer.verified || volunteer.verificationStatus !== 'Verified') return 'This volunteer is still pending verification and cannot receive tasks yet.';
  if (!volunteer.available) return 'This volunteer is offline and cannot take tasks. Wait until they go online.';
  return null;
}

/** Collection time a task inherits from its donation; null when no usable timestamp exists. */
function getDonationDue(donation: Donation): string | null {
  for (const value of [donation.collectionDeadline, donation.expiryDateTime]) {
    if (!value) continue;
    const time = Date.parse(value);
    if (Number.isFinite(time)) return new Date(time).toISOString();
  }
  return null;
}

/** Active tasks the organization can hand to a volunteer: claimed donations still awaiting collection. */
export function getActiveOrgTasks(
  donations: Donation[],
  tasks: VolunteerTask[],
  orgId: string,
  now: Date = new Date()
): ActiveVolunteerTask[] {
  if (!orgId) return [];
  const takenDonationIds = new Set(
    tasks.filter((task) => task.status !== 'Cancelled' && Boolean(task.donationId)).map((task) => task.donationId)
  );
  return donations.flatMap((donation) => {
    if (donation.matchedOrgId !== orgId) return [];
    if (!['Accepted', 'Scheduled for Pickup'].includes(donation.status)) return [];
    if (donation.volunteerId) return [];
    if (takenDonationIds.has(donation.id)) return [];
    const due = getDonationDue(donation);
    if (!due || new Date(due) <= now) return [];
    return [{
      donationId: donation.id,
      refNumber: donation.refNumber,
      title: `${donation.quantity} ${donation.unit} ${donation.foodName} from ${donation.donorName}`,
      kind: 'Pickup',
      dueDateTime: due,
      donorName: donation.donorName,
      location: donation.approxLocation,
    }];
  });
}

export function validateVolunteerTask(
  draft: VolunteerTaskDraft,
  users: User[],
  orgId: string,
  donations: Donation[],
  tasks: VolunteerTask[],
  now: Date = new Date()
): { valid: boolean; error?: string; activeTask?: ActiveVolunteerTask } {
  const assignmentError = getVolunteerAssignmentError(users, orgId, draft.volunteerId);
  if (assignmentError) return { valid: false, error: assignmentError };
  const activeTask = getActiveOrgTasks(donations, tasks, orgId, now).find(
    (task) => task.donationId === draft.donationId
  );
  if (!activeTask) {
    return {
      valid: false,
      error: 'Pick an active task from your organization. Accept a donation first, or choose one that is still waiting for a volunteer.',
    };
  }
  return { valid: true, activeTask };
}

/** A task is waiting for sign-off when the volunteer has sent delivery photo proof. */
export function isVolunteerTaskAwaitingSignOff(task: VolunteerTask): boolean {
  return task.status === 'Returned' || task.status === 'Submitted';
}

/**
 * The shop confirms collection with photo proof. A pickup counts as assigned
 * when the donation has a volunteer or an organization task is linked to it.
 */
export function getShopPickupConfirmError(
  donation: Donation,
  shop: User | undefined,
  task?: VolunteerTask
): string | null {
  if (!shop || shop.role !== 'donor') return 'Sign in as the Shop to confirm this pickup.';
  if (donation.donorId !== shop.id) return 'Only the Shop that posted this donation can confirm its pickup.';
  if (!['Accepted', 'Scheduled for Pickup'].includes(donation.status)) {
    return 'This donation is not waiting for a pickup confirmation.';
  }
  const linkedTask = task && task.donationId === donation.id && task.status !== 'Cancelled' ? task : undefined;
  if (!donation.volunteerId && !linkedTask) {
    return 'Wait until a volunteer is assigned before confirming the pickup.';
  }
  if (donation.pickupConfirmedAt || linkedTask?.pickupConfirmedAt) {
    return 'This pickup is already confirmed with a photo.';
  }
  return null;
}

/** Only the assigned volunteer sends delivery photo proof, and only after the shop confirmed collection. */
export function getTaskDeliveryPhotoError(task: VolunteerTask, volunteer: User | undefined): string | null {
  if (!volunteer || volunteer.role !== 'volunteer') return 'Sign in as a Volunteer to send delivery photos.';
  if (task.volunteerId !== volunteer.id) return 'Only the assigned volunteer can add the delivery photo.';
  if (task.status === 'Completed') return 'This task is already completed.';
  if (task.status === 'Cancelled') return 'This task was cancelled by the organization.';
  if (isVolunteerTaskAwaitingSignOff(task) || task.deliveryPhotoUrl) {
    return 'The delivery photo is already sent. Wait for the organization to mark it complete.';
  }
  if (!task.pickupConfirmedAt) {
    return 'The shop must confirm the pickup with a photo before you can send the delivery photo.';
  }
  return null;
}

/** Volunteer proof for pickups that are not organization tasks. */
export function getVolunteerHandoverPhotoError(donation: Donation, volunteer: User | undefined): string | null {
  if (!volunteer || volunteer.role !== 'volunteer') return 'Sign in as a Volunteer to send a handover photo.';
  if (donation.volunteerId !== volunteer.id) return 'Only the assigned volunteer can send this handover photo.';
  if (donation.status !== 'Scheduled for Pickup') return 'Only a scheduled pickup can be handed over.';
  if (!donation.pickupConfirmedAt) return 'The shop must confirm the pickup with a photo first.';
  if (donation.handoverPhotoUrl) {
    return 'The handover photo is already sent. The organization will confirm distribution.';
  }
  return null;
}

/**
 * The organization signs off a delivery only after both proofs exist:
 * the shop's pickup photo and the rider's delivery photo.
 */
export function getDonationCompletionError(
  donation: Donation,
  org: User | undefined,
  task?: VolunteerTask
): string | null {
  if (!org || org.role !== 'organization') return 'Sign in as an organization to confirm deliveries.';
  if (donation.matchedOrgId !== org.id) return 'Only the matched Organization can confirm this delivery.';
  if (donation.status !== 'Scheduled for Pickup') return 'Only a scheduled pickup can be marked delivered.';
  const linkedTask = task && task.donationId === donation.id && task.status !== 'Cancelled' ? task : undefined;
  const pickupPhoto = donation.pickupPhotoUrl || linkedTask?.pickupPhotoUrl;
  if (!pickupPhoto) return 'The shop must send a pickup photo before you can confirm this delivery.';
  const deliveryPhoto = donation.handoverPhotoUrl || linkedTask?.deliveryPhotoUrl;
  if (!deliveryPhoto) return 'The rider must send a delivery photo before you can confirm this delivery.';
  return null;
}

/** Only the assigning organization marks completion, after the delivery photo arrives. */
export function getVolunteerTaskVerifyError(task: VolunteerTask, orgId: string): string | null {
  if (task.orgId !== orgId) return 'Only the organization that assigned this task can mark it complete.';
  if (task.status === 'Completed') return 'This task is already completed.';
  if (task.status === 'Cancelled') return 'This task was cancelled.';
  if (!task.pickupPhotoUrl) {
    return 'The shop must send pickup photo proof before you can mark this task complete.';
  }
  if (!isVolunteerTaskAwaitingSignOff(task)) {
    return 'The volunteer must add a delivery photo before you can mark this task complete.';
  }
  if (task.status === 'Returned' && !task.deliveryPhotoUrl) {
    return 'The volunteer must add a delivery photo before you can mark this task complete.';
  }
  return null;
}
