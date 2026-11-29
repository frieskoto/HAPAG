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
});
