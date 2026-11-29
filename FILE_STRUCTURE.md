# HAPAG Project File Structure

## Directory Organization

```
HAPAG/
├── README.md                 # Project overview & quick start
├── CHANGELOG.md              # Version history & feature tracking
├── FILE_STRUCTURE.md         # This file
├── HANDOFF.md                # Session handoff document
├── package.json              # Dependencies & scripts
├── tsconfig.json             # TypeScript config
├── vite.config.ts            # Vite bundler config
├── index.html                # HTML entry point
│
├── src/
│   ├── main.tsx              # React entry point (DO NOT EDIT)
│   ├── index.css             # Global styles
│   │
│   ├── App.tsx               # ✅ LEAN STATE/ROUTING SHELL (~1,013 lines)
│   │   (Imports: pages/, components/, hooks/, data/, types/)
│   │
│   ├── components/           # Reusable UI components
│   │   ├── index.ts          # Barrel export (clean imports)
│   │   ├── BottomNavBar.tsx   # Role-based bottom navigation (mobile)
│   │   ├── SidebarNav.tsx     # Desktop sidebar navigation
│   │   ├── DonationCard.tsx   # Donation list item card
│   │   ├── StatusBadge.tsx    # Status indicator badge
│   │   └── MapView.tsx        # MapLibre map component
│   │
│   ├── pages/                # Screen/page components (FULLY EXTRACTED - 22 screens)
│   │   ├── index.ts          # Barrel export
│   │   ├── auth/
│   │   │   └── AuthFlowScreens.tsx
│   │   ├── donor/
│   │   │   ├── DonorDashboard.tsx
│   │   │   ├── PostDonationScreen.tsx
│   │   │   ├── MyDonationsScreen.tsx
│   │   │   ├── SmartMatchScreen.tsx
│   │   │   └── PickupSchedulingScreen.tsx
│   │   ├── organization/
│   │   │   ├── OrganizationDashboard.tsx
│   │   │   ├── DiscoverDonationsScreen.tsx
│   │   │   ├── OrgOffersAndScheduleScreen.tsx
│   │   │   ├── OrganizationNeedsScreen.tsx
│   │   │   └── RecipientOrgDetailScreen.tsx
│   │   ├── volunteer/
│   │   │   ├── VolunteerDashboard.tsx
│   │   │   ├── VolunteerAssignmentsScreen.tsx
│   │   │   └── VolunteerHistoryScreen.tsx
│   │   ├── admin/
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── AdminUsersVerificationScreen.tsx
│   │   │   ├── AdminDonationsIssuesScreen.tsx
│   │   │   └── AdminSystemSettingsScreen.tsx
│   │   └── shared/
│   │       ├── DonationDetailScreen.tsx
│   │       ├── ImpactDashboardScreen.tsx
│   │       ├── NotificationsScreen.tsx
│   │       ├── ProfileScreen.tsx
│   │       ├── HelpFaqScreen.tsx
│   │       └── SettingsScreen.tsx
│   │
│   ├── types/                # TypeScript interfaces & types
│   │   └── index.ts          # Complete domain types (User, Donation, Notification, Issue, Role, SubScreen, AuthScreen, RegistrationFormData)
│   │
│   ├── utils/                # Business logic & utilities
│   │   ├── smartmatch.ts     # SmartMatch algorithm
│   │   └── foodSafety.ts     # Food safety validation
│   │
│   ├── data/                 # Constants & fixtures
│   │   ├── constants.ts      # Food categories, storage types, allergens, presets, road distance matrix
│   │   └── fixtures.ts       # Sample users, donations, notifications, issues
│   │
│   ├── hooks/                # Custom React hooks
│   │   └── usePersistentState.ts  # localStorage persistence
│   │
│   └── styles/               # Additional stylesheets (using Tailwind)
│       └── [empty]
│
├── public/                   # Static assets (optional)
├── dist/                     # Production build output (generated)
└── node_modules/             # Dependencies (generated)
```

---

## Component Hierarchy

### Pages (FULLY EXTRACTED - 22 screens)
Each role has a dedicated folder with all its screens:

```
pages/
├── auth/
│   └── AuthFlowScreens.tsx           # Splash, Welcome, Login, Register, OTP, Verify Email
│
├── donor/
│   ├── DonorDashboard.tsx            # Home dashboard with metrics & activity
│   ├── PostDonationScreen.tsx        # Create new food donation
│   ├── MyDonationsScreen.tsx         # List & manage own donations
│   ├── SmartMatchScreen.tsx          # SmartMatch algorithm UI
│   └── PickupSchedulingScreen.tsx    # Schedule volunteer pickup
│
├── organization/
│   ├── OrganizationDashboard.tsx     # Home dashboard with needs & metrics
│   ├── DiscoverDonationsScreen.tsx   # Browse available donations
│   ├── OrgOffersAndScheduleScreen.tsx # Manage offers & schedule pickups
│   ├── OrganizationNeedsScreen.tsx   # Edit food needs & capacity
│   └── RecipientOrgDetailScreen.tsx  # View org details for SmartMatch
│
├── volunteer/
│   ├── VolunteerDashboard.tsx        # Home dashboard with availability
│   ├── VolunteerAssignmentsScreen.tsx # Active delivery assignments
│   └── VolunteerHistoryScreen.tsx    # Completed deliveries history
│
├── admin/
│   ├── AdminDashboard.tsx            # Platform overview & metrics
│   ├── AdminUsersVerificationScreen.tsx # Verify/reject user accounts
│   ├── AdminDonationsIssuesScreen.tsx  # Monitor donations & food safety issues
│   └── AdminSystemSettingsScreen.tsx   # Configure SmartMatch radius, etc.
│
├── shared/
│   ├── DonationDetailScreen.tsx      # Full donation view (all roles)
│   ├── ImpactDashboardScreen.tsx     # Community impact metrics
│   ├── NotificationsScreen.tsx       # Role-filtered notifications
│   ├── ProfileScreen.tsx             # User profile & settings
│   ├── HelpFaqScreen.tsx             # FAQ & help
│   └── SettingsScreen.tsx            # App settings & reset demo
│
└── index.ts                          # Barrel export for all pages
```

### Components (Reusable - 5 components)
```
components/
├── BottomNavBar.tsx          # Role-aware bottom navigation (mobile, md:hidden)
├── SidebarNav.tsx            # Desktop sidebar navigation (md:flex)
├── DonationCard.tsx          # Donation list item card
├── StatusBadge.tsx           # Status indicator with color coding
├── MapView.tsx               # MapLibre map with donations/orgs/volunteers
└── index.ts                  # Barrel export
```

---

## Import Patterns

### ✅ Clean Imports (Use These)
```typescript
// From barrel exports
import { DonorDashboard, OrganizationDashboard } from '@/pages';
import { BottomNavBar, SidebarNav, DonationCard } from '@/components';
import { User, Donation, Notification, Issue, Role, SubScreen } from '@/types';
import { calculateSmartMatches } from '@/utils/smartmatch';
import { validateDonationSafety } from '@/utils/foodSafety';
import { usePersistentState, resetHapagDemoData } from '@/hooks/usePersistentState';
import { FOOD_CATEGORIES, STORAGE_TYPES, ROAD_DISTANCE_MATRIX } from '@/data/constants';
import { INITIAL_USERS, INITIAL_DONATIONS, INITIAL_NOTIFICATIONS, INITIAL_ISSUES } from '@/data/fixtures';
```

### ❌ Avoid Deep Imports
```typescript
// DON'T DO THIS:
import { DonorDashboard } from '@/pages/donor/DonorDashboard';
import { BottomNavBar } from '@/components/BottomNavBar';
```

---

## Data Flow

### Sample Data (MOVED TO FIXTURES)
```
src/data/fixtures.ts (imported by App.tsx):
├── INITIAL_USERS (8 users across 4 roles)
├── INITIAL_DONATIONS (3 donations in various states)
├── INITIAL_NOTIFICATIONS (5 role-targeted notifications)
└── INITIAL_ISSUES (2 food safety issues)

src/data/constants.ts:
├── FOOD_CATEGORIES
├── STORAGE_TYPES
├── ALLERGEN_OPTIONS
├── FOOD_IMAGE_PRESETS
└── ROAD_DISTANCE_MATRIX (Metro Manila)
```

---

## Module Export Chains

Each folder has an `index.ts` for clean re-exports:

```typescript
// src/pages/index.ts - exports all 22 screens + AuthFlowScreens types
export { AuthFlowScreens } from './auth/AuthFlowScreens';
export type { RegistrationFormData } from './auth/AuthFlowScreens';
export { DonorDashboard } from './donor/DonorDashboard';
// ... all other screens

// src/components/index.ts
export { BottomNavBar } from './BottomNavBar';
export { SidebarNav } from './SidebarNav';
export { DonationCard } from './DonationCard';
export { StatusBadge } from './StatusBadge';
export { MapView, getCityCoords, CITY_COORDS } from './MapView';
export type { MapItem } from './MapView';

// src/data/index.ts
export {
  FOOD_CATEGORIES,
  STORAGE_TYPES,
  ALLERGEN_OPTIONS,
  FOOD_IMAGE_PRESETS,
  ROAD_DISTANCE_MATRIX,
} from './constants';
export {
  INITIAL_USERS,
  INITIAL_DONATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ISSUES,
} from './fixtures';
```

---

## TypeScript Path Aliases (Configured)

In `tsconfig.json`:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/pages": ["src/pages"],
      "@/components": ["src/components"],
      "@/types": ["src/types"],
      "@/utils": ["src/utils"],
      "@/data": ["src/data"],
      "@/hooks": ["src/hooks"]
    }
  }
}
```

Then use:
```typescript
import { DonorDashboard } from '@/pages';
import { FOOD_CATEGORIES } from '@/data';
import { usePersistentState } from '@/hooks';
```

---

## Development Workflow

### File Organization Checklist
- [x] Create `pages/` folders by role
- [x] Create `components/` folder for reusables
- [x] Create `types/index.ts` with all TypeScript interfaces
- [x] Create `utils/smartmatch.ts` with algorithm
- [x] Create `utils/foodSafety.ts` with validation
- [x] Create `data/constants.ts` with food/storage constants
- [x] Create `data/fixtures.ts` with sample data
- [x] Create `hooks/usePersistentState.ts` with localStorage persistence
- [x] Create barrel exports (`index.ts`) in each folder
- [x] Extract all dashboard screens from `App.tsx`
- [x] Extract all shared screens into `pages/shared/`
- [x] Extract reusable components (BottomNavBar, SidebarNav, DonationCard, StatusBadge, MapView)
- [x] Update `App.tsx` to import from modular structure
- [x] Add TypeScript path aliases to `tsconfig.json`
- [ ] Enable TypeScript strict mode (`"strict": true`)
- [ ] Add Vitest unit tests
- [ ] Add ESLint configuration
- [ ] Add npm test/lint/typecheck scripts

---

## File Size Reference

| File | Lines | Status |
|------|-------|--------|
| App.tsx | 1,013 | ✅ Lean state/routing shell |
| DonorDashboard.tsx | 125 | ✅ Extracted |
| OrganizationDashboard.tsx | 150 | ✅ Extracted |
| VolunteerDashboard.tsx | 140 | ✅ Extracted |
| AdminDashboard.tsx | 155 | ✅ Extracted |
| DonationCard.tsx | 50 | ✅ Extracted |
| BottomNavBar.tsx | 85 | ✅ Extracted |
| SidebarNav.tsx | ~100 | ✅ Extracted |
| StatusBadge.tsx | ~40 | ✅ Extracted |
| MapView.tsx | ~120 | ✅ Extracted |
| usePersistentState.ts | ~80 | ✅ Extracted |
| smartmatch.ts | ~150 | ✅ Extracted |
| foodSafety.ts | ~100 | ✅ Extracted |
| fixtures.ts | ~200 | ✅ Extracted |
| constants.ts | ~150 | ✅ Extracted |
| types/index.ts | ~120 | ✅ Complete |

**Achieved**: Reduced `App.tsx` from 4,402 to 1,013 lines (77% reduction)

---

## Notes

- **App.tsx**: Now a lean state/routing shell (~1,013 lines) importing all screens from `src/pages/`, components from `src/components/`, hooks from `src/hooks/`, data from `src/data/`
- **Index Files**: Each folder uses `index.ts` as barrel export for clean re-exports
- **Tailwind CSS v4**: All styling uses Tailwind; no separate CSS files needed
- **Type Safety**: All components have TypeScript interfaces defined in `types/index.ts`
- **Constants**: Food data (categories, storage, allergens, presets, road matrix) centralized in `data/constants.ts`
- **Sample Data**: All moved from `App.tsx` to `data/fixtures.ts`
- **Persistence**: `usePersistentState` hook provides localStorage persistence for all state
- **Responsive**: Desktop (`md:`) uses `SidebarNav` + `max-w-6xl` grids; mobile uses `BottomNavBar`

---

**Last Updated**: 2026-11-29  
**Version**: 0.1.0 (Modularized)  
**Next Phase**: Enable TypeScript strict mode, add Vitest tests, add ESLint
