import type { ScreenRoute } from './types';

export const adminRoutes: ScreenRoute[] = [
  { path: 'home', tab: 'dashboard', title: 'Home', source: 'src/pages/admin/AdminDashboard.tsx' },
  { path: 'users', tab: 'users', title: 'User verification', source: 'src/pages/admin/AdminUsersVerificationScreen.tsx' },
  { path: 'donations', tab: 'donations', title: 'Platform donations', source: 'src/pages/admin/AdminDonationsIssuesScreen.tsx' },
  { path: 'reports', tab: 'reports', title: 'Impact reports', source: 'src/pages/shared/ImpactDashboardScreen.tsx' },
  { path: 'platform-settings', tab: 'settings', title: 'Platform settings', source: 'src/pages/admin/AdminSystemSettingsScreen.tsx' },
];
