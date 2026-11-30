import type { ScreenRoute } from './types';

export const volunteerRoutes: ScreenRoute[] = [
  { path: 'home', tab: 'home', title: 'Home', source: 'src/pages/volunteer/VolunteerDashboard.tsx' },
  { path: 'assignments', tab: 'assignments', title: 'Assignments', source: 'src/pages/volunteer/VolunteerAssignmentsScreen.tsx' },
  { path: 'activity', tab: 'activities', title: 'Activity', source: 'src/pages/volunteer/VolunteerHistoryScreen.tsx' },
];
