import type { AuthScreen, Role, SubScreen } from '../types';

export interface ScreenRoute {
  path: string;
  title: string;
  source: string;
  tab?: string;
}

export interface AppNavigationState {
  authScreen: AuthScreen;
  activeRole: Role;
  activeTab: string;
  subScreen: SubScreen;
  regRole: Role;
  notFound: boolean;
  unknownPath?: string;
  search?: string;
}
