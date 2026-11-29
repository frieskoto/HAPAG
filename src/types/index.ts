export type Role = 'donor' | 'organization' | 'volunteer' | 'admin';

export type AuthScreen =
  | 'splash'
  | 'welcome'
  | 'login'
  | 'role-select'
  | 'register'
  | 'forgot-password'
  | 'verify-email'
  | 'app';

export type SubScreen =
  | { name: 'post-donation' }
  | { name: 'donation-detail'; id: string }
  | { name: 'schedule-pickup'; id: string }
  | { name: 'org-detail'; id: string; donationId?: string }
  | { name: 'impact' }
  | { name: 'faqs' }
  | { name: 'settings' }
  | { name: 'org-needs' }
  | { name: 'verify-docs'; userId: string }
  | null;

export interface User {
  id: string;
  role: Role | string;
  name: string;
  email: string;
  phone: string;
  city: string;
  verified: boolean;
  verificationStatus: 'Verified' | 'Pending' | 'Rejected' | string;
  joinedDate: string;
  suspended: boolean;
  businessName?: string;
  businessType?: string;
  orgName?: string;
  orgType?: string;
  urgency?: 'Urgent' | 'Moderate' | 'Low' | string;
  peopleServed?: number;
  maxCapacity?: number;
  currentLoad?: number;
  acceptedCategories?: string[];
  storageFacilities?: string[];
  hasTransport?: boolean;
  vehicleType?: string;
  available?: boolean;
  completedDeliveries?: number;
  rating?: number;
  title?: string;
  barangay?: string;
  exactAddress?: string;
  lat?: number;
  lng?: number;
  coords?: { x: number; y: number };
  documents?: string[];
}

export interface TimelineEvent {
  status: string;
  time: string;
  actor: string;
  note: string;
}

export interface Donation {
  id: string;
  refNumber: string;
  donorId: string;
  donorName: string;
  donorCity: string;
  approxLocation: string;
  exactPickupAddress: string;
  foodName: string;
  category: string;
  description: string;
  quantity: number;
  unit: string;
  estimatedServings: number;
  estimatedValuePhp: number;
  imagePreset: string;
  prepDateTime: string;
  expiryDateTime: string;
  collectionDeadline: string;
  storageReq: string;
  allergens: string[];
  pickupWindow: string;
  instructions: string;
  status:
    | 'Available'
    | 'Offered'
    | 'Accepted'
    | 'Scheduled for Pickup'
    | 'Distributed'
    | 'Cancelled'
    | string;
  matchedOrgId: string | null;
  matchedOrgName: string | null;
  volunteerId: string | null;
  volunteerName: string | null;
  scheduledTime: string | null;
  createdAt: string;
  timeline: TimelineEvent[];
  distributionNote?: string;
}

export interface Notification {
  id: string;
  targetRole: 'all' | Role | string;
  type: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface Issue {
  id: string;
  refNumber: string;
  reporter: string;
  subject: string;
  severity: 'Low' | 'Medium' | 'High' | string;
  status: 'Open' | 'Resolved' | string;
  date: string;
  notes: string;
}

export interface SmartMatchBreakdownItem {
  score: number;
  max: number;
  label: string;
}

export interface SmartMatchBreakdown {
  urgency: SmartMatchBreakdownItem;
  people: SmartMatchBreakdownItem;
  distance: SmartMatchBreakdownItem;
  compatibility: SmartMatchBreakdownItem;
  readiness: SmartMatchBreakdownItem;
}

export interface SmartMatchResult {
  org: User;
  distanceKm: number;
  travelMins: number;
  remainingCapacity: number;
  categoryMatch: boolean;
  storageCompatible: boolean;
  capacitySufficient: boolean;
  withinRadius: boolean;
  totalScore: number;
  breakdown: SmartMatchBreakdown;
  recommendationReason: string;
}
