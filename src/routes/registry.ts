import type { Role } from '../types';
import { shopRoutes } from './shop';
import { organizationRoutes } from './organization';
import { volunteerRoutes } from './volunteer';
import { adminRoutes } from './admin';
import type { ScreenRoute } from './types';

export const roleRoutes: Record<Role, ScreenRoute[]> = {
  donor: shopRoutes, organization: organizationRoutes, volunteer: volunteerRoutes, admin: adminRoutes,
};
export const sharedRoutes: ScreenRoute[] = [
  { path: 'alerts', tab: 'notifications', title: 'Alerts', source: 'src/pages/shared/NotificationsScreen.tsx' },
  { path: 'profile', tab: 'profile', title: 'Profile', source: 'src/pages/shared/ProfileScreen.tsx' },
  { path: 'settings', title: 'Account settings', source: 'src/pages/shared/SettingsScreen.tsx' },
  { path: 'help', title: 'Help and FAQs', source: 'src/pages/shared/HelpFaqScreen.tsx' },
  { path: 'impact', title: 'Community impact', source: 'src/pages/shared/ImpactDashboardScreen.tsx' },
  { path: 'donations/:id', title: 'Donation details', source: 'src/pages/shared/DonationDetailScreen.tsx' },
  { path: 'organizations/:id', title: 'Organization details', source: 'src/pages/organization/RecipientOrgDetailScreen.tsx' },
];
export const authRoutes: ScreenRoute[] = [
  { path: '/welcome', title: 'Welcome', source: 'src/pages/auth/AuthFlowScreens.tsx' },
  { path: '/login', title: 'Demo login', source: 'src/pages/auth/AuthFlowScreens.tsx' },
  { path: '/account-access', title: 'Account access', source: 'src/pages/auth/AuthFlowScreens.tsx' },
  { path: '/register/role', title: 'Choose a role', source: 'src/pages/auth/AuthFlowScreens.tsx' },
  { path: '/register/:role', title: 'Register', source: 'src/pages/auth/AuthFlowScreens.tsx' },
  { path: '/register/saved', title: 'Registration saved', source: 'src/pages/auth/AuthFlowScreens.tsx' },
];
/** Source paths point to the actual rendered screen files; route modules do not duplicate pages. */
export const routeRegistry = [...Object.values(roleRoutes).flat(), ...sharedRoutes, ...authRoutes];
