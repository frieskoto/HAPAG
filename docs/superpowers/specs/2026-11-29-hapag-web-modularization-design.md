# HAPAG Frontend Modularization, Responsive Web Layout & Reliability Design

**Date:** 2026-11-29
**Status:** Draft — awaiting approval

## 1. Intent & Why

HAPAG is a mobile-first React + TypeScript + Vite prototype for Philippine food-donation matching (SmartMatch). Earlier work removed the simulated phone bezel/status bar and created partial `src/pages/`, `src/components/`, and `src/utils/smartmatch.ts` modules, but `src/App.tsx` (~3,800 lines) still duplicates those components, leaves 3 Admin tabs (`donations`, `reports`, `settings`) blank, resets all state on refresh, lacks automated tests/linting, and constrains desktop users to a narrow single-column view.

This milestone turns HAPAG into a clean, modular, persistent, responsive web application with strict TypeScript, ESLint, and Vitest test coverage—without changing core demo workflows or requiring a backend.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
1. **Restore Admin Navigation**: Re-wire the `donations`, `reports`, and `settings` tabs for `activeRole === 'admin'` so every item in `BottomNavBar` and the desktop sidebar renders its screen.
2. **Deduplicate & Modularize**: Remove duplicate `calculateSmartMatches`, `BottomNavBar`, `DonationCard`, and dashboard components from `src/App.tsx`; extract all remaining inline screens into `src/pages/` and shared UI into `src/components/` so `src/App.tsx` is a focused state/routing shell.
3. **Responsive Web Layout**: Widen the app container on desktop (`max-w-6xl`) with a persistent left navigation sidebar (`md:flex`), keep `BottomNavBar` mobile-only (`md:hidden`), and use multi-column grids (`md:grid-cols-2`) for dashboards, donation lists, and SmartMatch results.
4. **LocalStorage Persistence**: Persist `users`, `donations`, `notifications`, `issues`, `radiusSteps`, and `activeRole` in `localStorage` via a reusable hook, with a "Reset Demo Data" control in Settings/Header.
5. **Testing, Linting & Strict TypeScript**: Add Vitest unit tests (SmartMatch scoring/hard filters + food-safety expiry validation), add ESLint (`npm run lint`, `npm test`), and enable `"strict": true` in `tsconfig.json`.

### Non-Goals
- Backend APIs, real authentication (OAuth/JWT), or database integration (Supabase/Firebase).
- Live Google Maps/OSRM routing or SMS/push notification services.
- Filipino/English i18n translation.

### Anti-Goals
- Breaking existing role-switching demo flows (`donor`, `organization`, `volunteer`, `admin`) or auth/onboarding screens.
- Overwriting `src/pages/*` `MapView` integrations that were already built in the extracted dashboards.
- Leaving `any` escape hatches everywhere just to silence `strict: true`—shared domain types in `src/types/index.ts` should cover `User`, `Donation`, `Notification`, `Issue`, and `SmartMatchResult`.

## 3. Constraints
- **Tech Stack**: React 19, TypeScript 7, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `react-map-gl/maplibre` + `maplibre-gl`.
- **Build Gate**: `npm run build` (`tsc && vite build`), `npm run lint`, and `npm test` must all pass with zero errors.
- **Data Compatibility**: `localStorage` keys must be versioned (e.g., `hapag_v1_*`) and safely fall back to `INITIAL_*` fixtures on corrupt JSON.

## 4. Approaches Considered

1. **Approach 1: Full Modularization + Web Upgrade *(Selected)***
   - Wire `src/App.tsx` to `src/utils/smartmatch.ts`, `src/components/`, and `src/pages/`, extract all remaining inline screens, add `usePersistentState`, upgrade to a responsive desktop sidebar + grid layout, and enable Vitest, ESLint, and TypeScript `strict: true`.
   - *Trade-off*: Touches more files up front, but eliminates all duplicate code and makes strict typing and unit testing straightforward.
2. **Approach 2: Fast In-Place Upgrade**
   - Fix Admin tabs, deduplicate `smartmatch.ts`, add `localStorage`, responsive layout, and Vitest/ESLint inside `src/App.tsx` while keeping ~2,800 lines of inline screens.
   - *Trade-off*: Fewer file moves initially, but leaves `src/App.tsx` monolithic and makes `strict: true` and component maintenance harder.

## 5. Architecture & Design

### 5.1 Module Layout
- **`src/types/index.ts`**: Expand interfaces (`User` role-specific fields, `SmartMatchResult`, `SmartMatchBreakdown`, `Role`, `AuthScreen`, `SubScreen`).
- **`src/hooks/usePersistentState.ts`**: Generic `usePersistentState<T>(key, initialValue)` hook using `localStorage` with safe JSON parse/stringify fallback, plus a `resetHapagDemoData()` helper.
- **`src/utils/foodSafety.ts`**: Pure validation helper `validateDonationSafety(...)` (expiry date check against current time, required fields, temperature/storage check) extracted from `PostDonationScreen` so it is unit-testable.
- **`src/utils/smartmatch.ts`**: Single source of truth for `calculateSmartMatches`, typed with `Donation`, `User`, and `SmartMatchResult`.
- **`src/components/`**:
  - `BottomNavBar.tsx` (mobile-only `md:hidden`)
  - `SidebarNav.tsx` (desktop-only `hidden md:flex` with role switcher, nav items, unread badge, and Auth Flow / Reset Demo buttons)
  - `DonationCard.tsx`, `StatusBadge.tsx`, `MapView.tsx`
- **`src/pages/`**:
  - `auth/AuthFlowScreens.tsx`
  - `donor/`: `DonorDashboard.tsx` (existing), `PostDonationScreen.tsx`, `MyDonationsScreen.tsx`, `SmartMatchScreen.tsx`, `PickupSchedulingScreen.tsx`
  - `organization/`: `OrganizationDashboard.tsx` (existing), `DiscoverDonationsScreen.tsx`, `OrgOffersAndScheduleScreen.tsx`, `OrganizationNeedsScreen.tsx`, `RecipientOrgDetailScreen.tsx`
  - `volunteer/`: `VolunteerDashboard.tsx` (existing), `VolunteerAssignmentsScreen.tsx`, `VolunteerHistoryScreen.tsx`
  - `admin/`: `AdminDashboard.tsx` (existing), `AdminUsersVerificationScreen.tsx`, `AdminDonationsIssuesScreen.tsx`, `AdminSystemSettingsScreen.tsx`
  - `shared/`: `DonationDetailScreen.tsx`, `ImpactDashboardScreen.tsx`, `NotificationsScreen.tsx`, `ProfileScreen.tsx`, `HelpFaqScreen.tsx`, `SettingsScreen.tsx`
- **`src/App.tsx`**: Owns state (`usePersistentState`), handlers, modal/toast overlays, and layout shell (`SidebarNav` + `main` + `BottomNavBar`).

### 5.2 Responsive Web Shell
- Outer container: `min-h-screen w-full bg-[#F5EFE4] text-[#1B4332]`
- Inner shell: `max-w-6xl mx-auto min-h-screen bg-[#FDFBF7] md:flex md:shadow-sm md:border-x md:border-[#E5DAC7]`
- Desktop (`md:` and up): Persistent `w-64` left `SidebarNav` with HAPAG branding, role switcher, navigation tabs, and "Reset Demo Data" / "Auth Flow" actions; top header simplified or hidden where redundant.
- Mobile (`< md`): Sticky top header with role switcher + sticky `BottomNavBar`.
- Content grids: Dashboard metric cards (`grid-cols-2 lg:grid-cols-4`), donation/match lists (`grid-cols-1 md:grid-cols-2 gap-3`).

### 5.3 Quality Tooling
- **Vitest**: `vitest` installed as devDependency with `"test": "vitest run"` in `package.json`. Unit tests in `src/utils/__tests__/smartmatch.test.ts` and `src/utils/__tests__/foodSafety.test.ts`.
- **ESLint**: `eslint` + `@eslint/js` + `typescript-eslint` + `eslint-plugin-react-hooks` with `"lint": "eslint src"` in `package.json`.
- **TypeScript**: `"strict": true` and `"noImplicitAny": true` enabled in `tsconfig.json`.

## 6. Left to the Builder (Implementation Plan)
- Exact prop interfaces when extracting each inline screen from `src/App.tsx` (preserving existing behavior and `MapView` integrations).
- Exact Vitest assertions for SmartMatch scoring weights, radius filtering, and expired-item rejection.
