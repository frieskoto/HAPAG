# HAPAG Web Modularization, Responsive Layout & Reliability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Modularize `src/App.tsx` into `src/pages/`, `src/components/`, `src/hooks/`, and `src/utils/`, restore the 3 Admin tabs, add `localStorage` persistence, upgrade to a responsive desktop/mobile web shell, and enable Vitest, ESLint, and TypeScript `strict: true`.

**Architecture:** `src/App.tsx` becomes a lean state/routing shell backed by `usePersistentState` (`localStorage`), importing `calculateSmartMatches` from `src/utils/smartmatch.ts`, `validateDonationSafety` from `src/utils/foodSafety.ts`, shared UI from `src/components/`, and all role/shared screens from `src/pages/`. Desktop viewports (`md:`) render a persistent `SidebarNav` and `max-w-6xl` multi-column grids while mobile viewports keep `BottomNavBar`.

**Tech Stack:** React 19, TypeScript 7 (`strict: true`), Vite 8, Tailwind CSS v4, `lucide-react`, `react-map-gl/maplibre`, Vitest, ESLint.

**Spec:** [docs/superpowers/specs/2026-11-29-hapag-web-modularization-design.md](../specs/2026-11-29-hapag-web-modularization-design.md)

## Global Constraints
- Preserve all 4 role workflows (`donor`, `organization`, `volunteer`, `admin`) and auth/onboarding screens.
- Preserve existing `MapView` integrations in `src/pages/*/Dashboard.tsx`.
- Version all `localStorage` keys as `hapag_v1_*` with safe JSON fallback to `INITIAL_*` fixtures.
- `npm run build`, `npm run lint`, and `npm test` must all pass with zero errors.

## Review Focus
- Corrupt or empty `localStorage` data must fall back to `INITIAL_*` fixtures without crashing on startup.
- Expired donation timestamps (`expiryDateTime <= now`) must be blocked by `validateDonationSafety`.
- `calculateSmartMatches` must cap `totalScore` at `<= 45` when category, storage, or capacity is incompatible, and sort within-radius matches first.
- Clicking Admin tabs (`dashboard`, `users`, `donations`, `reports`, `settings`) must render valid screens in both desktop `SidebarNav` and mobile `BottomNavBar`.
- Switching roles (`donor`, `organization`, `volunteer`, `admin`) must reset `subScreen` and set a valid default `activeTab`.

---

### Task 1: Domain Types, Vitest & ESLint Setup

**Files:**
- Modify: `package.json`
- Modify: `src/types/index.ts`
- Create: `eslint.config.js`
- Create: `src/utils/__tests__/smartmatch.test.ts`

**Interfaces:**
- Produces: `Role`, `AuthScreen`, `SubScreen`, `SmartMatchBreakdown`, `SmartMatchResult`, expanded `User` & `Donation` fields in `src/types/index.ts`.

- [ ] **Step 1: Install Vitest and ESLint packages**

Run: `npm install -D vitest eslint @eslint/js typescript-eslint eslint-plugin-react-hooks`

- [ ] **Step 2: Add `test` and `lint` scripts to `package.json`**

Add `"test": "vitest run"` and `"lint": "eslint src"` to `"scripts"` in `package.json`.

- [ ] **Step 3: Create `eslint.config.js`**

Configure ESLint flat config with `@eslint/js`, `typescript-eslint`, and `eslint-plugin-react-hooks` targeting `src/**/*.{ts,tsx}`.

- [ ] **Step 4: Expand `src/types/index.ts`**

Add `Role`, `AuthScreen`, `SubScreen`, `SmartMatchBreakdown`, `SmartMatchResult`, and optional role-specific fields on `User` (`businessType`, `orgType`, `urgency`, `peopleServed`, `maxCapacity`, `currentLoad`, `acceptedCategories`, `storageFacilities`, `hasTransport`, `vehicleType`, `available`, `completedDeliveries`, `rating`, `title`).

- [ ] **Step 5: Write SmartMatch unit tests in `src/utils/__tests__/smartmatch.test.ts`**

Write tests verifying:
1. Returns `[]` when `donation` is null.
2. Excludes unverified or suspended organizations.
3. Caps `totalScore` at `<= 45` when `storageCompatible`, `categoryMatch`, or `capacitySufficient` is false.
4. Sorts `withinRadius === true` matches before out-of-radius matches, then by `totalScore` descending.

- [ ] **Step 6: Run tests and lint**

Run: `npm test` and `npm run lint`
Expected: `smartmatch.test.ts` passes; `eslint` runs.

---

### Task 2: Food Safety Validation Utility & Persistence Hook

**Files:**
- Create: `src/utils/foodSafety.ts`
- Create: `src/utils/__tests__/foodSafety.test.ts`
- Create: `src/hooks/usePersistentState.ts`
- Modify: `src/utils/smartmatch.ts`

**Interfaces:**
- Produces:
  - `validateDonationSafety(input: { foodName: string; quantity: number; expiryDateTime: string; safetyConfirmed: boolean }, now?: Date): { valid: boolean; error?: string }` in `src/utils/foodSafety.ts`
  - `usePersistentState<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>]` and `resetHapagDemoData(): void` in `src/hooks/usePersistentState.ts`
  - Typed `calculateSmartMatches(donation: Donation | null | undefined, organizations: User[], maxRadiusKm?: number): SmartMatchResult[]` in `src/utils/smartmatch.ts`

- [ ] **Step 1: Write failing test in `src/utils/__tests__/foodSafety.test.ts`**

Assert `validateDonationSafety` rejects:
- missing `foodName` or `quantity <= 0`
- `expiryDateTime` in the past (`<= now`)
- `safetyConfirmed === false`
And accepts valid future-dated confirmed input.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/utils/__tests__/foodSafety.test.ts`
Expected: FAIL (`Cannot find module '../foodSafety'`).

- [ ] **Step 3: Implement `src/utils/foodSafety.ts`**

Implement `validateDonationSafety` returning `{ valid: false, error: string }` on invalid inputs and `{ valid: true }` otherwise.

- [ ] **Step 4: Type `src/utils/smartmatch.ts`**

Replace `any` types with `Donation`, `User`, and `SmartMatchResult` from `../types`.

- [ ] **Step 5: Implement `src/hooks/usePersistentState.ts`**

Use `hapag_v1_` prefix, `try/catch` around `JSON.parse(localStorage.getItem(key))`, and export `resetHapagDemoData()` clearing all `hapag_v1_*` keys.

- [ ] **Step 6: Verify tests pass**

Run: `npm test`
Expected: All tests in `smartmatch.test.ts` and `foodSafety.test.ts` PASS.

---

### Task 3: Shared UI Components & Desktop Sidebar

**Files:**
- Create: `src/components/StatusBadge.tsx`
- Create: `src/components/SidebarNav.tsx`
- Modify: `src/components/BottomNavBar.tsx`
- Modify: `src/components/index.ts`

**Interfaces:**
- Produces:
  - `StatusBadge({ status }: { status: Donation['status'] | string })`
  - `SidebarNav({ activeRole, activeTab, currentUser, unreadNotifCount, onSelectTab, onSwitchRole, onOpenAuth, onResetDemo })`
  - `BottomNavBar` updated with `md:hidden` so it only renders on mobile viewports.

- [ ] **Step 1: Create `src/components/StatusBadge.tsx`**

Extract `StatusBadge` from `src/App.tsx` with typed status styling.

- [ ] **Step 2: Create `src/components/SidebarNav.tsx`**

Build desktop sidebar (`hidden md:flex md:flex-col w-64 shrink-0 bg-[#1B4332] text-[#FDFBF7]`) containing HAPAG branding, active user summary, 4-role switcher, role-specific navigation tabs with unread badge, "Auth Flow" button, and "Reset Demo Data" button.

- [ ] **Step 3: Update `src/components/BottomNavBar.tsx` and `src/components/index.ts`**

Add `md:hidden` to `BottomNavBar` `<nav>` className; export `StatusBadge` and `SidebarNav` from `src/components/index.ts`.

---

### Task 4: Extract Auth & Donor Screens

**Files:**
- Create: `src/pages/auth/AuthFlowScreens.tsx`
- Create: `src/pages/donor/PostDonationScreen.tsx`
- Create: `src/pages/donor/MyDonationsScreen.tsx`
- Create: `src/pages/donor/SmartMatchScreen.tsx`
- Create: `src/pages/donor/PickupSchedulingScreen.tsx`

**Interfaces:**
- Consumes: `validateDonationSafety` (`src/utils/foodSafety.ts`), `calculateSmartMatches` (`src/utils/smartmatch.ts`), `DonationCard`, `StatusBadge`, `MapView` (`src/components/`).
- Produces: Typed exports for `AuthFlowScreens`, `PostDonationScreen`, `MyDonationsScreen`, `SmartMatchScreen`, `PickupSchedulingScreen`.

- [ ] **Step 1: Extract `AuthFlowScreens` to `src/pages/auth/AuthFlowScreens.tsx`**

Move `AuthFlowScreens` with explicit TypeScript prop types.

- [ ] **Step 2: Extract Donor screens (`PostDonationScreen`, `MyDonationsScreen`, `SmartMatchScreen`, `PickupSchedulingScreen`)**

Move each screen into `src/pages/donor/`, wire `PostDonationScreen` to `validateDonationSafety`, wire `SmartMatchScreen` to `calculateSmartMatches` from `src/utils/smartmatch.ts`, and apply `md:grid-cols-2` responsive list grids where appropriate.

---

### Task 5: Extract Organization, Volunteer, Admin & Shared Screens

**Files:**
- Create: `src/pages/organization/DiscoverDonationsScreen.tsx`
- Create: `src/pages/organization/OrgOffersAndScheduleScreen.tsx`
- Create: `src/pages/organization/OrganizationNeedsScreen.tsx`
- Create: `src/pages/organization/RecipientOrgDetailScreen.tsx`
- Create: `src/pages/volunteer/VolunteerAssignmentsScreen.tsx`
- Create: `src/pages/volunteer/VolunteerHistoryScreen.tsx`
- Create: `src/pages/admin/AdminUsersVerificationScreen.tsx`
- Create: `src/pages/admin/AdminDonationsIssuesScreen.tsx`
- Create: `src/pages/admin/AdminSystemSettingsScreen.tsx`
- Create: `src/pages/shared/DonationDetailScreen.tsx`
- Create: `src/pages/shared/ImpactDashboardScreen.tsx`
- Create: `src/pages/shared/NotificationsScreen.tsx`
- Create: `src/pages/shared/ProfileScreen.tsx`
- Create: `src/pages/shared/HelpFaqScreen.tsx`
- Create: `src/pages/shared/SettingsScreen.tsx`
- Modify: `src/pages/index.ts`

**Interfaces:**
- Produces: All extracted screen components exported from `src/pages/index.ts` alongside the existing 4 dashboards (`DonorDashboard`, `OrganizationDashboard`, `VolunteerDashboard`, `AdminDashboardScreen`).

- [ ] **Step 1: Extract Organization & Volunteer screens**

Create the 4 organization screens and 2 volunteer screens with explicit TypeScript props and `md:grid-cols-2` card grids.

- [ ] **Step 2: Extract Admin & Shared screens**

Create the 3 admin screens (`AdminUsersVerificationScreen`, `AdminDonationsIssuesScreen`, `AdminSystemSettingsScreen`) and 6 shared screens (`DonationDetailScreen`, `ImpactDashboardScreen`, `NotificationsScreen`, `ProfileScreen`, `HelpFaqScreen`, `SettingsScreen`). Add a "Reset Demo Data" button to `SettingsScreen`.

- [ ] **Step 3: Export all pages from `src/pages/index.ts`**

---

### Task 6: Wire `src/App.tsx`, Responsive Web Shell, Strict TypeScript & Final Verification

**Files:**
- Modify: `src/App.tsx`
- Modify: `tsconfig.json`

**Interfaces:**
- Consumes: All exports from `src/pages`, `src/components`, `src/hooks/usePersistentState`, `src/types`.

- [ ] **Step 1: Refactor `src/App.tsx` to use extracted modules and `usePersistentState`**

- Remove inline `calculateSmartMatches`, `BottomNavBar`, `DonationCard`, `StatusBadge`, and all extracted screen functions.
- Replace `useState` for `users`, `donations`, `notifications`, `issues`, `radiusSteps`, and `activeRole` with `usePersistentState('hapag_v1_*', ...)`.
- Restore the 3 Admin tabs (`donations` -> `AdminDonationsIssuesScreen`, `reports` -> `ImpactDashboardScreen`, `settings` -> `AdminSystemSettingsScreen`).
- Pass `organizations` to `DonorDashboard` and `users` to `VolunteerDashboard` so their `MapView` integrations work.
- Upgrade the layout shell to `max-w-6xl mx-auto min-h-screen bg-[#FDFBF7] md:flex` with `SidebarNav` on desktop (`md:flex`), mobile sticky `<header>` (`md:hidden`), and `BottomNavBar` (`md:hidden`).

- [ ] **Step 2: Enable strict TypeScript in `tsconfig.json`**

Set `"strict": true` and `"noImplicitAny": true` in `tsconfig.json`. Fix any remaining type errors across `src/`.

- [ ] **Step 3: Run full verification suite**

Run: `npm run build`, `npm run lint`, and `npm test`
Expected: All 3 commands exit `0` with zero TypeScript, ESLint, or Vitest errors.
