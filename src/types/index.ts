export interface User {
  id: string;
  role: 'donor' | 'organization' | 'volunteer' | 'admin';
  name: string;
  email: string;
  phone: string;
  city: string;
  verified: boolean;
  verificationStatus: 'Verified' | 'Pending' | 'Rejected';
  joinedDate: string;
  suspended: boolean;
  businessName?: string;
  orgName?: string;
  barangay?: string;
  exactAddress?: string;
  coords?: { x: number; y: number };
  documents?: string[];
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
  status: 'Available' | 'Offered' | 'Accepted' | 'Scheduled for Pickup' | 'Picked Up' | 'Delivered' | 'Distributed' | 'Cancelled';
  matchedOrgId: string | null;
  matchedOrgName: string | null;
  volunteerId: string | null;
  volunteerName: string | null;
  scheduledTime: string | null;
  createdAt: string;
  timeline: TimelineEvent[];
  distributionNote?: string;
}

export interface TimelineEvent {
  status: string;
  time: string;
  actor: string;
  note: string;
}

export interface Notification {
  id: string;
  targetRole: 'all' | 'donor' | 'organization' | 'volunteer' | 'admin';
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
  severity: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'Resolved';
  date: string;
  notes: string;
}
