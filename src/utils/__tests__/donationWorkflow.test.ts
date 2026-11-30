import { describe, expect, it } from 'vitest';
import { getWorkflowError } from '../donationWorkflow';
import { INITIAL_DONATIONS, INITIAL_USERS } from '../../data/fixtures';
import type { Donation, User } from '../../types';

const shop = INITIAL_USERS.find(u => u.role === 'donor') as User;
const org = INITIAL_USERS.find(u => u.role === 'organization') as User;
const volunteer = INITIAL_USERS.find(u => u.role === 'volunteer') as User;
const accepted = { ...INITIAL_DONATIONS[0], status: 'Accepted', donorId: shop.id, matchedOrgId: org.id, volunteerId: null } as Donation;

describe('donation workflow permissions', () => {
  it('only lets an involved shop or organization schedule an accepted donation', () => {
    expect(getWorkflowError('schedule', shop, accepted)).toBeNull();
    expect(getWorkflowError('schedule', org, accepted)).toBeNull();
    expect(getWorkflowError('schedule', { ...shop, id: 'someone-else' }, accepted)).toBeTruthy();
    expect(getWorkflowError('schedule', shop, { ...accepted, status: 'Distributed' })).toBeTruthy();
  });
  it('blocks offline or unverified volunteers and reassignment of claimed tasks', () => {
    expect(getWorkflowError('take-task', { ...volunteer, verified: true, available: true }, accepted)).toBeNull();
    expect(getWorkflowError('take-task', { ...volunteer, available: false }, accepted)).toBeTruthy();
    expect(getWorkflowError('take-task', { ...volunteer, verified: false }, accepted)).toBeTruthy();
    expect(getWorkflowError('take-task', volunteer, { ...accepted, volunteerId: 'another-rider' })).toBeTruthy();
  });
  it('only allows the matched organization to complete scheduled pickups', () => {
    const scheduled = { ...accepted, status: 'Scheduled for Pickup', volunteerId: volunteer.id };
    expect(getWorkflowError('complete', org, scheduled)).toBeNull();
    expect(getWorkflowError('complete', volunteer, scheduled)).toBeTruthy();
    expect(getWorkflowError('complete', shop, scheduled)).toBeTruthy();
    expect(getWorkflowError('complete', { ...org, suspended: true }, scheduled)).toBeTruthy();
    expect(getWorkflowError('complete', org, accepted)).toBeTruthy();
  });
});
