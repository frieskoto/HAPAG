import type { ScreenRoute } from './types';

export const organizationRoutes: ScreenRoute[] = [
  { path: 'home', tab: 'home', title: 'Home', source: 'src/pages/organization/OrganizationDashboard.tsx' },
  { path: 'smart-match', tab: 'smartmatch', title: 'SmartMatch', source: 'src/pages/organization/SmartMatchScreen.tsx' },
  { path: 'discover', tab: 'discover', title: 'Discover donations', source: 'src/pages/organization/DiscoverDonationsScreen.tsx' },
  { path: 'needs', title: 'Needs and capacity', source: 'src/pages/organization/OrganizationNeedsScreen.tsx' },
  { path: 'donations/:id/schedule', title: 'Schedule pickup', source: 'src/pages/donor/PickupSchedulingScreen.tsx' },
];
