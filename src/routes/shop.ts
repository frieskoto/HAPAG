import type { ScreenRoute } from './types';

export const shopRoutes: ScreenRoute[] = [
  { path: 'home', tab: 'home', title: 'Home', source: 'src/pages/donor/DonorDashboard.tsx' },
  { path: 'donations', tab: 'donations', title: 'Shop donations', source: 'src/pages/donor/MyDonationsScreen.tsx' },
  { path: 'donations/new', title: 'Post donation', source: 'src/pages/donor/PostDonationScreen.tsx' },
  { path: 'donations/:id/schedule', title: 'Schedule pickup', source: 'src/pages/donor/PickupSchedulingScreen.tsx' },
];
