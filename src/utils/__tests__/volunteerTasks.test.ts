import { describe, expect, it } from 'vitest';
import {
  getActiveOrgTasks,
  getAssignableVolunteers,
  getJoinedOrgVolunteers,
  getShopPickupConfirmError,
  getTaskDeliveryPhotoError,
  getVolunteerAssignmentError,
  getVolunteerHandoverPhotoError,
  getVolunteerTaskVerifyError,
  isVolunteerTaskAwaitingSignOff,
  validateVolunteerTask,
} from '../volunteerTasks';
import type { Donation, User, VolunteerTask } from '../../types';

const base = {
  id: 'vol-1', role: 'volunteer', verified: true, verificationStatus: 'Verified',
  suspended: false, volunteerOrgId: 'org-1', available: true,
} as User;
const shop = { id: 'shop-1', role: 'donor', verified: true, verificationStatus: 'Verified', suspended: false } as User;
const now = new Date('2026-12-01T10:00');

const donation = {
  id: 'don-1', refNumber: 'HPG-2026-0847', donorName: 'Kusina Express', donorCity: 'Taguig',
  donorId: 'shop-1', matchedOrgId: 'org-1', matchedOrgName: 'Pasay Community Kitchen', foodName: 'Pancit Palabok',
  quantity: 24, unit: 'trays', approxLocation: 'Brgy. Fort Bonifacio, Taguig', status: 'Accepted',
  volunteerId: null, scheduledTime: null, collectionDeadline: '2026-12-01T15:00',
  expiryDateTime: '2026-12-01T18:00',
} as Donation;

const task = {
  id: 'task-1', orgId: 'org-1', orgName: 'Pasay Community Kitchen', volunteerId: 'vol-1',
  volunteerName: 'Kuya Marco', donationId: 'don-1', donorName: 'Kusina Express',
  title: '24 trays Pancit Palabok', kind: 'Pickup',
  dueDateTime: '2026-12-01T07:00:00.000Z', notes: '', status: 'Assigned',
  createdAt: '2026-12-01T02:00:00.000Z',
} as VolunteerTask;

const draft = { volunteerId: 'vol-1', donationId: 'don-1', notes: '' };
const pickedUpAt = '2026-12-01T11:00:00.000Z';

describe('organization volunteer tasks', () => {
  it('only lists volunteers who joined the organization account', () => {
    const users = [base, { ...base, id: 'vol-2', volunteerOrgId: 'org-2' }, { ...base, id: 'org', role: 'organization', volunteerOrgId: 'org-1' }];
    expect(getJoinedOrgVolunteers(users, 'org-1').map((user) => user.id)).toEqual(['vol-1']);
  });

  it('only offers joined volunteers who are verified, active and online', () => {
    const users = [
      base,
      { ...base, id: 'offline', available: false },
      { ...base, id: 'pending', verified: false, verificationStatus: 'Pending' },
      { ...base, id: 'suspended', suspended: true },
      { ...base, id: 'other-org', volunteerOrgId: 'org-2' },
    ];
    expect(getAssignableVolunteers(users, 'org-1').map((user) => user.id)).toEqual(['vol-1']);
  });

  it('explains why a volunteer cannot receive tasks', () => {
    const users = [
      base,
      { ...base, id: 'offline', available: false },
      { ...base, id: 'pending', verified: false, verificationStatus: 'Pending' },
      { ...base, id: 'other-org', volunteerOrgId: 'org-2' },
    ];
    expect(getVolunteerAssignmentError(users, 'org-1', 'vol-1')).toBeNull();
    expect(getVolunteerAssignmentError(users, 'org-1', 'offline')).toMatch(/offline/i);
    expect(getVolunteerAssignmentError(users, 'org-1', 'pending')).toMatch(/pending verification/i);
    expect(getVolunteerAssignmentError(users, 'org-1', 'other-org')).toMatch(/joined your organization/i);
    expect(getVolunteerAssignmentError(users, 'org-1', 'missing')).toMatch(/choose a volunteer/i);
  });

  it('offers only unsettled active donations from the organization', () => {
    const donations = [
      donation,
      { ...donation, id: 'other-org', matchedOrgId: 'org-2' },
      { ...donation, id: 'available', status: 'Available' },
      { ...donation, id: 'assigned', volunteerId: 'vol-2' },
      { ...donation, id: 'expired', collectionDeadline: '2026-12-01T08:00', expiryDateTime: '2026-12-01T09:00' },
      { ...donation, id: 'distributed', status: 'Distributed' },
    ];
    const active = getActiveOrgTasks(donations, [{ ...task, donationId: 'other-org' } as VolunteerTask], 'org-1', now);
    expect(active.map((item) => item.donationId)).toEqual(['don-1']);
    expect(active[0].title).toMatch(/24 trays Pancit Palabok from Kusina Express/);
    expect(active[0].dueDateTime).toBe(new Date('2026-12-01T15:00').toISOString());
  });

  it('rejects assignments without an active task or with an offline volunteer', () => {
    const users = [base, { ...base, id: 'offline', available: false }];
    expect(validateVolunteerTask(draft, users, 'org-1', [donation], [], now)).toEqual({
      valid: true,
      activeTask: expect.objectContaining({ donationId: 'don-1' }),
    });
    expect(validateVolunteerTask(draft, users, 'org-1', [donation], [task], now).valid).toBe(false);
    expect(validateVolunteerTask(draft, users, 'org-1', [{ ...donation, status: 'Available' }], [], now).valid).toBe(false);
    expect(validateVolunteerTask({ ...draft, volunteerId: 'offline' }, users, 'org-1', [donation], [], now).error).toMatch(/offline/i);
  });

  it('requires the shop to confirm pickup with photo proof', () => {
    const scheduled = { ...donation, status: 'Scheduled for Pickup', volunteerId: 'vol-1' } as Donation;
    expect(getShopPickupConfirmError(scheduled, shop)).toBeNull();
    expect(getShopPickupConfirmError(scheduled, base)).toMatch(/sign in as the shop/i);
    expect(getShopPickupConfirmError(scheduled, { ...shop, id: 'shop-2' })).toMatch(/posted this donation/i);
    expect(getShopPickupConfirmError({ ...scheduled, volunteerId: null }, shop)).toMatch(/volunteer is assigned/i);
    expect(getShopPickupConfirmError({ ...scheduled, pickupConfirmedAt: pickedUpAt }, shop)).toMatch(/already confirmed/i);
    // An organization task counts as an assigned pickup even when the donation has no volunteer.
    expect(getShopPickupConfirmError(donation, shop, task)).toBeNull();
  });

  it('lets only the assigned volunteer send delivery photos after the shop confirms pickup', () => {
    const picked = { ...task, status: 'PickedUp', pickupConfirmedAt: pickedUpAt, pickupPhotoUrl: 'data:image/jpeg;base64,pickup' } as VolunteerTask;
    expect(getTaskDeliveryPhotoError(picked, base)).toBeNull();
    expect(getTaskDeliveryPhotoError(task, base)).toMatch(/shop must confirm/i);
    expect(getTaskDeliveryPhotoError(picked, { ...base, id: 'vol-2' })).toMatch(/assigned volunteer/i);
    expect(getTaskDeliveryPhotoError({ ...picked, status: 'Returned', deliveryPhotoUrl: 'data:image/jpeg;base64,drop' }, base)).toMatch(/already sent/i);
    expect(getTaskDeliveryPhotoError({ ...picked, status: 'Completed' }, base)).toMatch(/already completed/i);
  });

  it('lets only the assigning organization mark a returned task complete', () => {
    const returned = {
      ...task, status: 'Returned', pickupConfirmedAt: pickedUpAt,
      pickupPhotoUrl: 'data:image/jpeg;base64,pickup',
      deliveryPhotoUrl: 'data:image/jpeg;base64,drop',
    } as VolunteerTask;
    expect(isVolunteerTaskAwaitingSignOff(returned)).toBe(true);
    expect(getVolunteerTaskVerifyError(returned, 'org-1')).toBeNull();
    expect(getVolunteerTaskVerifyError(task, 'org-1')).toMatch(/shop must send pickup photo/i);
    expect(getVolunteerTaskVerifyError({ ...returned, deliveryPhotoUrl: undefined }, 'org-1')).toMatch(/delivery photo/i);
    expect(getVolunteerTaskVerifyError({ ...returned, pickupPhotoUrl: undefined }, 'org-1')).toMatch(/shop must send pickup photo/i);
    expect(getVolunteerTaskVerifyError(returned, 'org-2')).toMatch(/that assigned/i);
    expect(getVolunteerTaskVerifyError({ ...returned, status: 'Completed' }, 'org-1')).toMatch(/already completed/i);
  });

  it('asks for pickup photo proof before a volunteer handover photo', () => {
    const scheduled = { ...donation, status: 'Scheduled for Pickup', volunteerId: 'vol-1' } as Donation;
    expect(getVolunteerHandoverPhotoError(scheduled, base)).toMatch(/shop must confirm/i);
    expect(getVolunteerHandoverPhotoError({ ...scheduled, pickupConfirmedAt: pickedUpAt }, base)).toBeNull();
    expect(getVolunteerHandoverPhotoError({ ...scheduled, pickupConfirmedAt: pickedUpAt }, shop)).toMatch(/sign in as a volunteer/i);
    expect(getVolunteerHandoverPhotoError({ ...scheduled, pickupConfirmedAt: pickedUpAt }, { ...base, id: 'vol-2' })).toMatch(/assigned volunteer/i);
    expect(getVolunteerHandoverPhotoError({ ...scheduled, pickupConfirmedAt: pickedUpAt, handoverPhotoUrl: 'data:image/jpeg;base64,drop' }, base)).toMatch(/already sent/i);
  });
});
