import { describe, expect, it } from 'vitest';
import { getOrganizationNeedsError } from '../../pages/organization/OrganizationNeedsScreen';

const valid = { peopleServed: 0, maxCapacity: 100, currentLoad: 0, urgency: 'Low', currentNeedsText: '', acceptedCategories: ['Bread and Bakery'], storageFacilities: ['Ambient'], hasTransport: false };
describe('organization needs validation', () => {
  it('preserves legitimate zero inventory and beneficiaries', () => {
    expect(getOrganizationNeedsError(valid)).toBeNull();
  });
  it.each([
    { maxCapacity: Number.NaN }, { maxCapacity: Infinity }, { currentLoad: -1 },
    { currentLoad: 101 }, { peopleServed: -1 }, { peopleServed: 1.5 },
    { acceptedCategories: [] }, { storageFacilities: [] }, { urgency: 'invalid' },
  ])('rejects invalid fields instead of clamping %j', (updates) => {
    expect(getOrganizationNeedsError({ ...valid, ...updates })).toEqual(expect.any(String));
  });
});
