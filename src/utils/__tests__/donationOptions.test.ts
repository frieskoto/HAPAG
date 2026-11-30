import { describe, expect, it } from 'vitest';
import { getDonationOptionsError } from '../donationOptions';
const options = { category: 'Bread and Bakery', storageReq: 'Ambient', unit: 'pieces', quantity: 10, estimatedServings: 10 };
describe('donation options', () => {
  it('rejects unknown options and invalid serving estimates', () => {
    for (const patch of [{ category: 'Unknown' }, { storageReq: 'Sunlight' }, { unit: 'unknown' }, { estimatedServings: 0 }, { estimatedServings: 1.5 }]) {
      expect(getDonationOptionsError({ ...options, ...patch })).toBeTruthy();
    }
  });
  it('allows fractional kilograms but requires whole counts for packaging units', () => {
    expect(getDonationOptionsError({ ...options, unit: 'kg', quantity: 0.5 })).toBeNull();
    expect(getDonationOptionsError({ ...options, quantity: 0.5 })).toBeTruthy();
    expect(getDonationOptionsError(options)).toBeNull();
  });
});
