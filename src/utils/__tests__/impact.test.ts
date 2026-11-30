import { describe, expect, it } from 'vitest';
import { calculateImpact } from '../impact';
import type { Donation } from '../../types';

const now = new Date('2026-11-30T12:00:00+08:00');
const donation = (updates: Partial<Donation> = {}) => ({ status: 'Distributed', createdAt: '2026-11-29T12:00:00+08:00', estimatedServings: 20, estimatedValuePhp: 100, category: 'Bread', matchedOrgId: 'org-1', timeline: [], ...updates } as Donation);

describe('calculateImpact', () => {
  it('counts only distributed records and unique recipients, deriving category shares', () => {
    const result = calculateImpact([donation(), donation({ category: 'Meals' }), donation({ status: 'Available', estimatedServings: 900 }), donation({ matchedOrgId: 'org-2', category: 'Meals' })], 'Monthly', now);
    expect(result.completed).toBe(3);
    expect(result.servings).toBe(60);
    expect(result.valuePhp).toBe(300);
    expect(result.organizations).toBe(2);
    expect(result.categories).toEqual([{ label: 'Meals', count: 2, percent: 67 }, { label: 'Bread', count: 1, percent: 33 }]);
  });
  it('uses a dated distribution event over the listing date', () => {
    const result = calculateImpact([donation({ createdAt: '2026-10-12T12:00:00+08:00', timeline: [{ status: 'Distributed', time: '2026-11-30T10:00:00+08:00', actor: 'Org', note: '' }] })], 'Monthly', now);
    expect(result.completed).toBe(1);
    expect(result.listingDateFallbacks).toBe(0);
  });
  it('uses Manila calendar boundaries rather than UTC day boundaries', () => {
    const result = calculateImpact([donation({ createdAt: '2026-11-29T17:00:00Z' }), donation({ createdAt: '2026-11-29T15:00:00Z' })], 'Daily', now);
    expect(result.completed).toBe(1);
  });
  it('accepts fully dated legacy fixtures and discloses listing-date fallback', () => {
    const result = calculateImpact([donation({ createdAt: '2026-11-27 01:00 PM' })], 'Monthly', now);
    expect(result.completed).toBe(1);
    expect(result.listingDateFallbacks).toBe(1);
  });
  it('excludes unknown or impossible dates and other reporting periods without inventing totals', () => {
    const result = calculateImpact([donation({ createdAt: 'Nov 27, 01:00 PM' }), donation({ createdAt: '2026-02-30 01:00 PM' }), donation({ createdAt: '2025-11-27T10:00:00+08:00' })], 'Yearly', now);
    expect(result.completed).toBe(0);
    expect(result.excludedUndated).toBe(2);
    expect(result.categories).toEqual([]);
  });
});
