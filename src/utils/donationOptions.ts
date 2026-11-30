import { FOOD_CATEGORIES, STORAGE_TYPES } from '../data/constants';
import type { Donation } from '../types';
export const DONATION_UNITS = ['pieces', 'meal boxes', 'packs', 'kg', 'trays'];
export function getDonationOptionsError(input: Partial<Donation>): string | null {
  if (!FOOD_CATEGORIES.includes(input.category ?? '')) return 'Choose a supported food category.';
  if (!STORAGE_TYPES.some(storage => storage.id === input.storageReq)) return 'Choose a storage requirement.';
  if (!DONATION_UNITS.includes(input.unit ?? '')) return 'Choose a supported quantity unit.';
  if (!Number.isFinite(input.quantity) || (input.quantity ?? 0) <= 0 || (input.unit !== 'kg' && !Number.isInteger(input.quantity))) return 'Enter a positive quantity. Pieces and packaged units must be whole numbers.';
  if (!Number.isInteger(input.estimatedServings) || (input.estimatedServings ?? 0) <= 0) return 'Enter estimated servings as a whole number greater than zero.';
  return null;
}
