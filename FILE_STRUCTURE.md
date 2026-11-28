# HAPAG Project File Structure

## Directory Organization

```
HAPAG/
├── README.md                 # Project overview & quick start
├── CHANGELOG.md              # Version history & feature tracking
├── FILE_STRUCTURE.md         # This file
├── package.json              # Dependencies & scripts
├── tsconfig.json             # TypeScript config
├── vite.config.ts            # Vite bundler config
├── index.html                # HTML entry point
│
├── src/
│   ├── main.tsx              # React entry point (DO NOT EDIT)
│   ├── index.css             # Global styles
│   │
│   ├── App.tsx               # 🔴 MONOLITHIC - TO BE REFACTORED
│   │   (Contains: auth flows, all dashboards, detail screens, all workflows)
│   │   (TODO: Extract into pages/ and components/)
│   │
│   ├── components/           # Reusable UI components
│   │   ├── index.ts          # Barrel export (clean imports)
│   │   ├── BottomNavBar.tsx   # Role-based bottom navigation
│   │   └── DonationCard.tsx   # Donation list item card
│   │
│   ├── pages/                # Screen/page components (extracted by role)
│   │   ├── index.ts          # Barrel export
│   │   ├── donor/
│   │   │   └── DonorDashboard.tsx       # Donor home dashboard
│   │   ├── organization/
│   │   │   └── OrganizationDashboard.tsx # Partner org home
│   │   ├── volunteer/
│   │   │   └── VolunteerDashboard.tsx   # Volunteer home
│   │   └── admin/
│   │       └── AdminDashboard.tsx       # Admin home
│   │
│   ├── types/                # TypeScript interfaces & types
│   │   └── index.ts          # Donation, User, Notification, Issue types
│   │
│   ├── utils/                # Business logic & utilities
│   │   └── smartmatch.ts     # SmartMatch algorithm
│   │
│   ├── data/                 # Constants & fixtures
│   │   └── constants.ts      # Food categories, storage types, allergens, presets
│   │
│   ├── hooks/                # Custom React hooks (placeholder)
│   │   └── [empty - ready for extraction]
│   │
│   └── styles/               # Additional stylesheets (placeholder)
│       └── [empty - using Tailwind CSS]
│
├── public/                   # Static assets (optional)
├── dist/                     # Production build output (generated)
└── node_modules/             # Dependencies (generated)
```

---

## Component Hierarchy

### Pages (Extracted)
Each role has a dedicated dashboard page:

```
pages/
├── donor/
│   ├── DonorDashboard.tsx
│   ├── PostDonationScreen.tsx      (TO BE EXTRACTED)
│   ├── MyDonationsScreen.tsx       (TO BE EXTRACTED)
│   └── SmartMatchScreen.tsx        (TO BE EXTRACTED)
│
├── organization/
│   ├── OrganizationDashboard.tsx
│   ├── DiscoverDonationsScreen.tsx (TO BE EXTRACTED)
│   ├── OrgOffersAndScheduleScreen.tsx (TO BE EXTRACTED)
│   └── OrganizationNeedsScreen.tsx (TO BE EXTRACTED)
│
├── volunteer/
│   ├── VolunteerDashboard.tsx
│   ├── VolunteerAssignmentsScreen.tsx (TO BE EXTRACTED)
│   └── VolunteerHistoryScreen.tsx  (TO BE EXTRACTED)
│
├── admin/
│   ├── AdminDashboard.tsx
│   ├── AdminUsersVerificationScreen.tsx (TO BE EXTRACTED)
│   ├── AdminDonationsIssuesScreen.tsx (TO BE EXTRACTED)
│   └── AdminSystemSettingsScreen.tsx (TO BE EXTRACTED)
│
├── shared/                   (TO BE CREATED)
│   ├── DonationDetailScreen.tsx
│   ├── AuthFlowScreens.tsx
│   ├── NotificationsScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── ImpactDashboardScreen.tsx
│   ├── PickupSchedulingScreen.tsx
│   ├── RecipientOrgDetailScreen.tsx
│   ├── HelpFaqScreen.tsx
│   └── SettingsScreen.tsx
│
└── index.ts                  # Barrel export for all pages
```

### Components (Reusable)
```
components/
├── BottomNavBar.tsx          # Role-aware bottom navigation (EXTRACTED)
├── DonationCard.tsx          # Donation list item (EXTRACTED)
├── MetricsCard.tsx           (TO BE EXTRACTED)
├── HeroCard.tsx              (TO BE EXTRACTED)
├── BannerCard.tsx            (TO BE EXTRACTED)
├── FormInput.tsx             (TO BE EXTRACTED)
├── Chips/Tags.tsx            (TO BE EXTRACTED)
└── index.ts                  # Barrel export
```

---

## Import Patterns

### ✅ Clean Imports (Use These)
```typescript
// From barrel exports
import { DonorDashboard, OrganizationDashboard } from '@/pages';
import { BottomNavBar, DonationCard } from '@/components';
import { User, Donation, Notification } from '@/types';
import { calculateSmartMatches } from '@/utils/smartmatch';
import { FOOD_CATEGORIES, STORAGE_TYPES } from '@/data/constants';
```

### ❌ Avoid Deep Imports
```typescript
// DON'T DO THIS:
import { DonorDashboard } from '@/pages/donor/DonorDashboard';
import { BottomNavBar } from '@/components/BottomNavBar';
```

---

## Extraction Priority (Phase 2)

### High Priority (Most Reused)
1. `DonationDetailScreen` → `pages/shared/`
2. `PickupSchedulingScreen` → `pages/shared/`
3. `RecipientOrgDetailScreen` → `pages/shared/`
4. Shared components: `MetricsCard`, `HeroCard`, `BannerCard`

### Medium Priority (Role-Specific)
5. `PostDonationScreen` → `pages/donor/`
6. `MyDonationsScreen` → `pages/donor/`
7. `SmartMatchScreen` → `pages/donor/`
8. All `Organization*` screens
9. All `Volunteer*` screens
10. All `Admin*` screens

### Low Priority (One-Off)
11. `AuthFlowScreens` → `pages/shared/`
12. `NotificationsScreen` → `pages/shared/`
13. `ProfileScreen` → `pages/shared/`
14. `ImpactDashboardScreen` → `pages/shared/`
15. `HelpFaqScreen` → `pages/shared/`
16. `SettingsScreen` → `pages/shared/`

---

## Data Flow

### Sample Data (TO BE MOVED)
```
App.tsx (currently contains):
├── INITIAL_USERS → data/fixtures.ts
├── INITIAL_DONATIONS → data/fixtures.ts
├── INITIAL_NOTIFICATIONS → data/fixtures.ts
├── INITIAL_ISSUES → data/fixtures.ts
└── FOOD_IMAGE_PRESETS → data/constants.ts (already done)
```

**Next step**: Create `src/data/fixtures.ts` and import in `App.tsx`.

---

## Module Export Chains

Each folder has an `index.ts` for clean re-exports:

```typescript
// src/pages/index.ts
export { DonorDashboard } from './donor/DonorDashboard';
export { OrganizationDashboard } from './organization/OrganizationDashboard';
export { VolunteerDashboard } from './volunteer/VolunteerDashboard';
export { AdminDashboardScreen } from './admin/AdminDashboard';

// src/components/index.ts
export { BottomNavBar } from './BottomNavBar';
export { DonationCard } from './DonationCard';

// src/data/index.ts (COMING SOON)
export {
  FOOD_CATEGORIES,
  STORAGE_TYPES,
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

## TypeScript Path Aliases (Optional)

Add to `tsconfig.json` for even cleaner imports:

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
      "@/data": ["src/data"]
    }
  }
}
```

Then use:
```typescript
import { DonorDashboard } from '@/pages';
import { FOOD_CATEGORIES } from '@/data';
```

---

## Development Workflow

### File Organization Checklist
- [x] Create `pages/` folders by role
- [x] Create `components/` folder for reusables
- [x] Create `types/index.ts` with all TypeScript interfaces
- [x] Create `utils/smartmatch.ts` with algorithm
- [x] Create `data/constants.ts` with food/storage constants
- [ ] Create `data/fixtures.ts` with sample data
- [ ] Create barrel exports (`index.ts`) in each folder
- [ ] Extract all dashboard screens from `App.tsx`
- [ ] Extract all shared screens into `pages/shared/`
- [ ] Extract reusable components (MetricsCard, HeroCard, etc.)
- [ ] Update `App.tsx` to import from modular structure
- [ ] Add TypeScript path aliases to `tsconfig.json`
- [ ] Update README.md with import examples

---

## File Size Reference

| File | Lines | Status |
|------|-------|--------|
| App.tsx | 4,402 | 🔴 Monolithic (TO BE SPLIT) |
| DonorDashboard.tsx | 125 | ✅ Extracted |
| OrganizationDashboard.tsx | 150 | ✅ Extracted |
| VolunteerDashboard.tsx | 140 | ✅ Extracted |
| AdminDashboard.tsx | 155 | ✅ Extracted |
| DonationCard.tsx | 50 | ✅ Extracted |
| BottomNavBar.tsx | 85 | ✅ Extracted |

**Goal for Phase 2**: Reduce `App.tsx` to <500 lines (state management only).

---

## Notes

- **Monolithic App.tsx**: Contains authentication, all dashboards, detail screens, and workflows. Needs systematic extraction.
- **Index Files**: Each folder uses `index.ts` as barrel export for clean re-exports.
- **Tailwind CSS**: All styling uses Tailwind; no separate CSS files needed.
- **Type Safety**: All components have TypeScript interfaces defined in `types/index.ts`.
- **Constants**: Food data (categories, storage, allergens, presets) centralized in `data/constants.ts`.
- **Sample Data**: To move from `App.tsx` to `data/fixtures.ts` in Phase 2.

---

**Last Updated**: 2026-11-29  
**Version**: 0.1.0 (Pre-modular)  
**Next Phase**: Complete page component extraction & data fixtures
