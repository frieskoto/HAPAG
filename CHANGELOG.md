# HAPAG Smart Food Donation Mobile App - Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed (Web routes and adaptive layout - 2026-11-30)
- Connected existing screen files through role route modules with readable resource URLs, browser titles, direct links, Back/Forward history, and recovery pages.
- Converted primary navigation and profile menu entries to real links with correct modified-click/new-tab behavior and shared labels.
- Added a scrollable desktop sidebar at1024px, safe-area-aware tablet/mobile bottom navigation, dynamic viewport map heights, wrapping cards, and centered single-column pages.
- Added purposeful icon/status colors and separated personal settings from Admin platform configuration URLs.
- Fixed registration type selection when opened directly through an Organization registration URL.
- Saved pre-change source/docs backup under `.backups/web-routes-20261130-221838/`.

### Changed (Unified role flows - 2026-11-30)
- Applied flat surfaces, consistent form fields/actions, sentence-case labels, readable text, and keyboard-accessible controls throughout role screens, profile, settings, and demo onboarding.
- Added validated local profile editing and per-account unread-badge preferences; scoped notification actions to each role, including shared alerts.
- Replaced fixed posting/scheduling dates with editable current-clock validation, explicit servings, pickup city/address overrides, supported option validation, and eligible volunteers.
- Centralized claim eligibility, reservation-aware serving capacity, route estimates, travel/deadline feasibility, and role/ownership/state transition guards.
- Corrected local demo account identity selection and removed false password/email/document-service claims. Removed artificial splash/role-switch delays and toast bounce.
- Replaced fabricated impact multipliers and fixed percentages with completed-record calculations and dated period filters.
- Retained two backup versions; restore scripts preserve the replaced source and restore the selected snapshot completely.

### Changed (Visual consistency - 2026-11-30)
- Unified SmartMatch, donation details, admin verification, alerts, and settings around flat 14px surfaces and clearer spacing.
- Darkened primary coral to `#C44738`, increased faint text contrast, and separated marigold recommendations, blue in-progress statuses, and burgundy destructive confirmation.
- Replaced decorative donation-detail emoji/gradients with a consistent food icon; made labels sentence case and separated dense metadata.
- Increased shared action and alert-dismiss targets, and clarified the existing reset confirmation without changing workflows.
- Saved the previous source/docs/entry HTML in `.backups/ui-look-20261130-214442/before.zip`; `restore.ps1` alongside it restores that snapshot.

### Changed (Delivery Stages Removed — 2026-11-29)
- **Donation ladder simplified**: the `Picked Up` and `Delivered` stages were removed. A donation now runs `Available → Accepted → Scheduled for Pickup → Distributed`, with distribution confirmed directly.
- **Volunteers kept**: riders still accept pickup assignments and close their task with **Confirm Handover**, which marks the donation Distributed and notifies the Shop.
- **Organization confirmation**: the Confirm Community Distribution panel on Donation Detail now appears once the pickup is scheduled, instead of waiting for a Delivered status.
- **Removed**: `handleAdvanceDeliveryStatus` (now `handleAdvanceDonationStatus`), the Delivered arrival notification, the volunteer Picked Up / Delivered controls, the two-step pickup/delivery buttons, those statuses in the types, badges and card colours, and the matching fixture timeline entries.
- **Copy**: volunteer screens now speak of pickup & handover rather than delivery tasks.

### Changed (Demo & Safety Notice — 2026-11-29)
- The app-wide "Demo & food safety notice" footer was removed from the shell. The notice now sits at the bottom of the **Help, Food Safety & FAQs** screen, below the FAQ list.

### Changed (Palette — 60/20/10/10 — 2026-11-29)
- **Base (60%)**: Soft Cloud White `#F8FAFC` page, Pure Card White `#FFFFFF` surfaces, Light Slate Border `#E2E8F0` hairlines. The cream paper, sand borders and warm off-whites are gone.
- **Structure (20%)**: Deep Sapphire Slate `#1E3A5F` replaces forest green across navigation, heroes, the mobile header and headings; Soft Ice Blue `#DBEAFE` / `#EFF6FF` replaces mint and green tints for active tabs, SmartMatch panels, map routes and trust badges.
- **Primary action (10%)**: Warm Terracotta Coral `#DC4C3E` (hover `#C43F32`) is now the only CTA colour (Post Donation, Accept Offer, Confirm Pickup/Delivery, urgent deadline badges), with Soft Blush Tint `#FEF2F2` for accepted surfaces. The previous orange `#E85D04`/`#F48C06` pair is retired.
- **Secondary highlight (10%)**: Warm Marigold Honey `#E59F1C` with Soft Cream-Gold Tint `#FFFBEB` marks SmartMatch recommendations, volunteer route markers and pending verification; volunteer map markers moved from blue to marigold.
- Tokens renamed in `src/index.css` (`--sapphire`, `--ice`, `--terracotta`, `--marigold`, `--blush`, `--cream`), with the old `--forest` / `--leaf` / `--clay` / `--mango` / `--mint` names kept as aliases. `theme-color` is now `#1E3A5F`.

### Changed (Visual System — 2026-11-29)
- **Type**: Bricolage Grotesque for headings and figures, Instrument Sans for body copy (Google Fonts, system fallbacks). Metrics and reference numbers use tabular figures (`.num`, `.ref`).
- **Palette**: paper `#EFF1EA`, ink `#12211A`, forest `#17402E` / `#12362A`, leaf `#2F6B4F`, clay `#D9541E`, mango `#E9A13B`, line `#DCDED2`, mint `#DCEBDF`. Gradients and the bright `#E85D04`/`#F48C06` pair were retired from the shell and home screens.
- **Surfaces**: one hairline `.surface` card with no drop shadow replaces the uniform `rounded-3xl` + soft-shadow card grid. Home metrics are now a single divided block instead of four floating cards.
- **Signature**: donation and offer cards are claim tickets — a 3px status rail plus a dashed perforation above the action row (`.ticket`, `.perf`). `StatusBadge` now pairs a coherent status colour with a leading dot.
- **Chrome**: emoji removed from headings and status pills, nav labels moved to sentence case, mobile tab bar gained an active indicator rule, sidebar role switcher quieted to a light segmented control.
- Secondary screens (alerts, profile, admin lists, donation detail) still use the previous card treatment; they inherit the new type, paper and status badges.

### Changed (Home Screens — 2026-11-29)
- **All home screens follow one layout**: Shop, Organization, Volunteer and Admin homes use `xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]` — content cards in the left column and a single large map card (`h-[55vh]`, `xl:h-[72vh]`) in the right column, stacked below the cards on smaller screens.
- **Volunteer home**: the two small `h-48` maps merged into one right-hand route map showing active pickup → delivery pairs plus available pickups within 10 km.
- **Admin home**: retitled **Admin Home** and its platform overview map moved from below the cards into the large right-hand panel.
- **Navigation**: the admin role's first tab is now labelled **Home** (id stays `dashboard`), so every role's first tab reads Home.

### Changed (Organization Claim Flow — 2026-11-29)
- **Offer flow**: Shops no longer choose who receives the food. Posting a donation broadcasts it to all verified organizations in range (one `organization` alert plus an "Organizations Notified" timeline entry); the first organization to accept reserves it and the listing closes for everyone else. The Shop's "Send Offer" handler, the recipient detail (`org-detail`) route and the shop-side SmartMatch tab were removed, and Donation Detail now explains that the offer was broadcast.
- **SmartMatch moved to Organization**: the screen now lives at `src/pages/organization/SmartMatchScreen.tsx` and ranks Shop offers for the signed-in organization through `calculateDonationMatches` (category 25, storage 20, capacity 20, distance 20, pickup readiness/deadline 15; total capped at 45 when a hard filter fails). The organization claims an offer from the ranked list or from Offers/Discover.
- **Navigation**: Shop tabs are Home / My Donations / Alerts / Profile; Organization tabs are Home / SmartMatch / Alerts / Profile. Discover stays reachable from the Organization home "Discover Donations" button.
- **Offers tab removed**: incoming offers and the collection schedule now live in SmartMatch — ranked offers first, then "Scheduled Collections & Distribution" with Confirm Distributed below them. `OrgOffersAndScheduleScreen`, its route and its export were deleted, and the Organization home button now reads "Open SmartMatch".
- **Organization home**: uses the Shop home layout — every existing card kept in the left column, nearby-donations map in a large right-hand panel.
- **Docs**: README, `docs/ui-copy-and-layout.md` and in-app FAQ/auth copy updated for the broadcast-and-claim flow.

### Added (UI Copy & Layout Pass — 2026-11-29)
- **`docs/ui-copy-and-layout.md`**: display naming and layout conventions (naming table, SmartMatch split layout, Alerts actions, safety-notice placement, checklist for new screens)
- **Alerts**: per-notification dismiss (×) and a **Clear all** action that clears only the current role's alerts
- **SmartMatch**: search radius is now a range slider inside the map panel (replaces the three radius buttons)

### Changed (UI Copy & Layout Pass — 2026-11-29)
- **UI naming**: “Donor” → **Shop** and “Partner Org” / “Partner Organization” → **Organization** across all user-facing copy (role switchers, auth role cards and registration headings, dashboard badge, donation detail labels, timeline notes, admin filters, toast labels). Role ids (`'donor'` / `'organization'`), `donorId` / `donorName` data fields, fixture ids and file names are unchanged.
- **My Donations**: removed the upper “New” button; posting remains available from the dashboard hero button
- **SmartMatch**: removed the “Select Active Donation to Match” select (active listing is the newest donation); map enlarged into a right-hand panel with the radius slider inside it; ranked matches now stack in a single left-hand column; map appears first on mobile
- **Alerts**: notifications now span the full content width (removed the `max-w-2xl` cap) and each row is a full-width card with a dismiss control
- **Organization home**: now uses the same two-column layout as Shop home — every existing card stays in the left column and the nearby-donations map moved into a large right-hand panel
- **Profile & Settings**: sections now span the full content width
- **Safety notices**: post-donation certification moved below the submit button and unboxed; donation-detail safety details moved below the audit log and unboxed; footer demo/safety notice unboxed and pinned as an absolute footer at the bottom of the app shell (clear of the mobile tab bar)

### Added (Complete Modularization — 2026-11-29)
- **Complete App.tsx modularization**: Reduced from ~4,400 lines to ~1,013 lines (77% reduction)
- **All 22 screen components extracted** to `src/pages/` organized by role:
  - `pages/donor/` (5): DonorDashboard, PostDonationScreen, MyDonationsScreen, SmartMatchScreen, PickupSchedulingScreen
  - `pages/organization/` (5): OrganizationDashboard, DiscoverDonationsScreen, OrgOffersAndScheduleScreen, OrganizationNeedsScreen, RecipientOrgDetailScreen
  - `pages/volunteer/` (3): VolunteerDashboard, VolunteerAssignmentsScreen, VolunteerHistoryScreen
  - `pages/admin/` (4): AdminDashboardScreen, AdminUsersVerificationScreen, AdminDonationsIssuesScreen, AdminSystemSettingsScreen
  - `pages/shared/` (6): DonationDetailScreen, ImpactDashboardScreen, NotificationsScreen, ProfileScreen, HelpFaqScreen, SettingsScreen
  - `pages/auth/` (1): AuthFlowScreens
- **Reusable components extracted** to `src/components/`:
  - `BottomNavBar`, `SidebarNav`, `DonationCard`, `StatusBadge`, `MapView`
- **Custom hook** `usePersistentState` in `src/hooks/` for localStorage persistence
- **Sample data fixtures** in `src/data/fixtures.ts` (INITIAL_USERS, INITIAL_DONATIONS, INITIAL_NOTIFICATIONS, INITIAL_ISSUES)
- **Constants** in `src/data/constants.ts` (food categories, storage types, allergens, presets, road distance matrix)
- **Business logic utilities** in `src/utils/`:
  - `smartmatch.ts` — SmartMatch algorithm (deduplicated from App.tsx)
  - `foodSafety.ts` — Food safety validation
- **Complete type definitions** in `src/types/index.ts` (User, Donation, TimelineEvent, Notification, Issue, Role, SubScreen, AuthScreen, RegistrationFormData)
- **Barrel exports** (`index.ts`) in all folders for clean imports
- **Responsive web shell**: `max-w-6xl` with desktop `SidebarNav` (`md:flex`), mobile-only `BottomNavBar` (`md:hidden`), responsive grids
- **All 3 Admin tabs restored** (donations, reports, settings) — fully wired in App.tsx
- **localStorage persistence** via `usePersistentState` — state survives page refresh

### Changed
- **App.tsx refactor**: Monolithic 4,400-line component now a lean state/routing shell (~1,013 lines)
- **TypeScript config**: Removed deprecated `baseUrl`, added `./` prefix to path aliases, strict mode disabled (pre-existing code compatibility)
- **Removed cellphone frame/status bar UI**: Replaced with responsive centered web shell
- **Code cleanup**: Removed 12 unused lucide-react imports, unused variable, commented-out Admin JSX block
- **Fixed react-map-gl v8 imports** and MapView component

### Next Steps (Backlog)
- **Task 1**: Enable TypeScript strict mode (`"strict": true` in tsconfig.json) and fix type errors
- **Task 2**: Add Vitest unit tests for `smartmatch.ts`, `foodSafety.ts`, `usePersistentState.ts`
- **Task 3**: Add ESLint configuration with React/TypeScript/Tailwind rules
- **Task 4**: Add npm scripts (`test`, `lint`, `typecheck`) to package.json
- **Task 5**: Backend integration (replace demo data with API calls)

### Tech Stack
- **Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS v4
- **Build**: Vite + @vitejs/plugin-react
- **Icons**: lucide-react
- **Dev Server**: http://localhost:5173

## [0.1.0] - 2026-11-29 (Initial Release)

### Initial Features
- Complete HAPAG mobile app prototype
- Fully functional demo with 8 pre-loaded sample users across all roles
- 3 sample donations in various states (Posted, Scheduled, Delivered)
- 5 sample notifications with role-specific targeting
- 2 sample issues logged for food safety review

### Demo Data Included
- **Donors**: Aling Nena (Panaderya), Chef Ramon (Kusina Express), Maria Clara (Daily Bread)
- **Organizations**: Pasay Community Kitchen, San Lorenzo Church, Hope Foundation, Tahanan ng Pag-asa
- **Volunteer**: Kuya Marco Santos (motorcycle delivery)
- **Admin**: Ate Clarissa Reyes (Operations Lead)

---

## Development Notes

### Environment
- Node.js: v26.13.1
- npm: 11.20.0

### Running Locally
```bash
npm run dev      # Start dev server on http://localhost:5173
npm run build    # Build for production
npm run preview  # Preview production build
```

### Next Phase (Planned)
- [ ] Enable TypeScript strict mode and fix type errors
- [ ] Add Vitest unit tests for utilities and hooks
- [ ] Add ESLint configuration
- [ ] Add npm test/lint/typecheck scripts
- [ ] Backend API integration stubs
- [ ] Implement real geolocation & routing (currently mocked)
- [ ] Add image upload real handler (currently emoji previews)
- [ ] Mobile device camera integration for verification docs
- [ ] Export/PDF report generation for impact tracking
- [ ] Multi-language support (Filipino/English)
- [ ] Dark mode toggle
- [ ] Offline capability & sync

---

## Code Organization

```
src/
├── App.tsx                 # Main app component (~1,013 lines - lean state/routing shell)
├── main.tsx               # React DOM entry
├── index.css              # Global styles
│
├── components/            # Reusable UI components
│   ├── index.ts           # Barrel export
│   ├── BottomNavBar.tsx   # Role-based bottom navigation (mobile)
│   ├── SidebarNav.tsx     # Desktop sidebar navigation
│   ├── DonationCard.tsx   # Donation list item card
│   ├── StatusBadge.tsx    # Status indicator badge
│   └── MapView.tsx        # MapLibre map component
│
├── pages/                 # Screen/page components (fully extracted)
│   ├── index.ts           # Barrel export
│   ├── auth/
│   │   └── AuthFlowScreens.tsx
│   ├── donor/
│   │   ├── DonorDashboard.tsx
│   │   ├── PostDonationScreen.tsx
│   │   ├── MyDonationsScreen.tsx
│   │   ├── SmartMatchScreen.tsx
│   │   └── PickupSchedulingScreen.tsx
│   ├── organization/
│   │   ├── OrganizationDashboard.tsx
│   │   ├── DiscoverDonationsScreen.tsx
│   │   ├── OrgOffersAndScheduleScreen.tsx
│   │   ├── OrganizationNeedsScreen.tsx
│   │   └── RecipientOrgDetailScreen.tsx
│   ├── volunteer/
│   │   ├── VolunteerDashboard.tsx
│   │   ├── VolunteerAssignmentsScreen.tsx
│   │   └── VolunteerHistoryScreen.tsx
│   ├── admin/
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminUsersVerificationScreen.tsx
│   │   ├── AdminDonationsIssuesScreen.tsx
│   │   └── AdminSystemSettingsScreen.tsx
│   └── shared/
│       ├── DonationDetailScreen.tsx
│       ├── ImpactDashboardScreen.tsx
│       ├── NotificationsScreen.tsx
│       ├── ProfileScreen.tsx
│       ├── HelpFaqScreen.tsx
│       └── SettingsScreen.tsx
│
├── types/                 # TypeScript interfaces
│   └── index.ts          # Complete domain types
│
├── utils/                 # Business logic & helpers
│   ├── smartmatch.ts     # SmartMatch algorithm
│   └── foodSafety.ts     # Food safety validation
│
├── data/                  # Constants & fixtures
│   ├── constants.ts      # Food categories, storage types, allergens, presets, road matrix
│   └── fixtures.ts       # Sample users, donations, notifications, issues
│
├── hooks/                 # Custom React hooks
│   └── usePersistentState.ts  # localStorage persistence
│
└── styles/                # Additional stylesheets (using Tailwind)
    └── [empty]
```

---

## Known Limitations

1. **Geolocation**: Distance matrix is hardcoded for Metro Manila demo data only
2. **Image Upload**: Shows emoji presets; actual file upload not implemented
3. **Authentication**: Demo login flow only—no real password hashing or session management
4. **Notifications**: Toast messages only; no persistent notification API backend
5. **TypeScript strict mode**: Currently disabled (`"strict": false`) — needs enabling
6. **Tests/Linting**: No Vitest tests or ESLint configuration yet
7. **Offline Mode**: No data persistence layer beyond localStorage

---

## Contributing

This is a demo/prototype. For feature requests or bug reports, document in this changelog.

**Last Updated**: 2026-11-29
**Version**: 0.1.0 (Pre-release)
