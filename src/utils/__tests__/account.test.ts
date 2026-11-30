import { describe, expect, it } from 'vitest';
import { validateProfile, validateRadiusSteps } from '../account';

describe('account options', () => {
  it('rejects blank or malformed editable profile details', () => {
    expect(validateProfile({ name: ' ', email: 'bad', phone: '', city: '' })).toBeTruthy();
    expect(validateProfile({ name: 'Nena', email: 'bad', phone: '09170000000', city: 'Makati' })).toBeTruthy();
    expect(validateProfile({ name: 'Nena', email: 'nena@example.com', phone: '09170000000', city: 'Makati' })).toBeNull();
  });
  it('requires finite positive strictly increasing radius options', () => {
    for (const steps of [[0, 5, 10], [5, 3, 10], [3, 3, 10], [3, NaN, 10], [3, 5, Infinity]]) {
      expect(validateRadiusSteps(steps)).toBeTruthy();
    }
    expect(validateRadiusSteps([3, 5, 10])).toBeNull();
  });
});
