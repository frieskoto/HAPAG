import { describe, it, expect } from 'vitest';
import { validateDonationSafety } from '../foodSafety';

describe('validateDonationSafety', () => {
  const now = new Date('2026-11-29T10:00:00');

  it('rejects missing food name or non-positive quantity', () => {
    expect(
      validateDonationSafety(
        { foodName: '  ', quantity: 10, expiryDateTime: '2026-11-30T10:00', safetyConfirmed: true },
        now
      ).valid
    ).toBe(false);

    expect(
      validateDonationSafety(
        { foodName: 'Bread', quantity: 0, expiryDateTime: '2026-11-30T10:00', safetyConfirmed: true },
        now
      ).valid
    ).toBe(false);
  });

  it('blocks expired or past-due food items', () => {
    const result = validateDonationSafety(
      { foodName: 'Bread', quantity: 20, expiryDateTime: '2026-11-29T09:30', safetyConfirmed: true },
      now
    );
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/expired/i);
  });

  it('requires food safety confirmation', () => {
    const result = validateDonationSafety(
      { foodName: 'Bread', quantity: 20, expiryDateTime: '2026-11-30T09:30', safetyConfirmed: false },
      now
    );
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/safety/i);
  });

  it('accepts valid future-dated confirmed donation', () => {
    const result = validateDonationSafety(
      { foodName: 'Pandesal', quantity: 50, expiryDateTime: '2026-11-30T09:30', safetyConfirmed: true },
      now
    );
    expect(result).toEqual({ valid: true });
  });

  it.each(['2026-11-29T10:01', 'invalid'])('rejects future or invalid preparation time %s', (prepDateTime) => {
    const result = validateDonationSafety({ foodName: 'Bread', quantity: 20, expiryDateTime: '2026-11-29T18:00', safetyConfirmed: true, prepDateTime }, now);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/preparation/i);
  });

  it.each(['', 'invalid', '2026-11-29T09:00', '2026-11-29T19:00'])('rejects invalid collection deadline %s', (collectionDeadline) => {
    const result = validateDonationSafety({ foodName: 'Bread', quantity: 20, expiryDateTime: '2026-11-29T18:00', safetyConfirmed: true, prepDateTime: '2026-11-29T08:00', collectionDeadline }, now);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/collection/i);
  });

  it('allows collection exactly at expiry', () => {
    expect(validateDonationSafety({ foodName: 'Bread', quantity: 20, expiryDateTime: '2026-11-29T18:00', safetyConfirmed: true, prepDateTime: '2026-11-29T08:00', collectionDeadline: '2026-11-29T18:00' }, now)).toEqual({ valid: true });
  });
});
