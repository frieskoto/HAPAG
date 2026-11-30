export interface DonationSafetyInput {
  foodName: string;
  quantity: number;
  expiryDateTime: string;
  safetyConfirmed: boolean;
  prepDateTime?: string;
  collectionDeadline?: string;
}

export interface DonationSafetyResult {
  valid: boolean;
  error?: string;
}

export function validateDonationSafety(
  input: DonationSafetyInput,
  now: Date = new Date()
): DonationSafetyResult {
  if (!input.foodName.trim() || !Number.isFinite(input.quantity) || input.quantity <= 0) {
    return { valid: false, error: 'Please enter a valid food name and quantity.' };
  }

  const expiry = new Date(input.expiryDateTime);
  if (!input.expiryDateTime || Number.isNaN(expiry.getTime()) || expiry.getTime() <= now.getTime()) {
    return {
      valid: false,
      error: 'Food safety block: Expired or past-due items cannot be donated.',
    };
  }

  if (!input.safetyConfirmed) {
    return {
      valid: false,
      error: 'Please confirm the food safety and condition checklist before posting.',
    };
  }

  if (input.prepDateTime !== undefined) {
    const prepared = new Date(input.prepDateTime).getTime();
    if (!Number.isFinite(prepared) || prepared > now.getTime() || prepared >= expiry.getTime()) {
      return { valid: false, error: 'Enter a valid preparation time at or before now and before expiry.' };
    }
  }

  if (input.collectionDeadline !== undefined) {
    const deadline = new Date(input.collectionDeadline).getTime();
    if (!Number.isFinite(deadline) || deadline <= now.getTime() || deadline > expiry.getTime()) {
      return { valid: false, error: 'Choose a collection deadline in the future, at or before expiry.' };
    }
  }

  return { valid: true };
}
