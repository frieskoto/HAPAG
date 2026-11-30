import type { User } from '../types';

export type ProfileUpdates = Pick<User, 'name' | 'email' | 'phone' | 'city'> &
  Partial<Pick<User, 'businessName' | 'orgName' | 'barangay' | 'exactAddress' | 'vehicleType'>>;

export function validateProfile(profile: ProfileUpdates): string | null {
  if (!profile.name.trim() || !profile.city.trim()) return 'Enter your name and city.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) return 'Enter a valid email address.';
  if (profile.phone.replace(/\D/g, '').length < 7) return 'Enter a valid contact phone number.';
  if (profile.businessName !== undefined && !profile.businessName.trim()) return 'Enter your shop name.';
  if (profile.orgName !== undefined && !profile.orgName.trim()) return 'Enter your organization name.';
  return null;
}

export function validateRadiusSteps(steps: number[]): string | null {
  return steps.length === 3 && steps.every((value, i) => Number.isFinite(value) && value > 0 && (i === 0 || value > steps[i - 1]))
    ? null : 'Enter three positive search radii in increasing order.';
}
