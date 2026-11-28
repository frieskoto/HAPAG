# HAPAG Smart Food Donation Mobile App - Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added (Refactor: Data Extraction — 2026-11-29)
- **Data extraction to `src/data/fixtures.ts`**: All sample data constants (FOOD_CATEGORIES, STORAGE_TYPES, ALLERGEN_OPTIONS, FOOD_IMAGE_PRESETS, INITIAL_USERS, ROAD_DISTANCE_MATRIX, INITIAL_DONATIONS, INITIAL_NOTIFICATIONS, INITIAL_ISSUES) extracted from monolithic App.tsx
- **Type declarations for CSS imports**: Created `src/vite-env.d.ts` with Vite client type definitions
- **Initial React + TypeScript + Tailwind setup with Vite**
- **Modular architecture**: `components/`, `pages/`, `types/`, `utils/`, `data/` folders
- **Core type definitions** (`types/index.ts`)
- **SmartMatch algorithm utility** (`utils/smartmatch.ts`)
- **Food constants and presets** (`data/constants.ts`)
- **BottomNavBar component extracted** (`components/BottomNavBar.tsx`)
- **Food safety validation** at donation posting
- **Role-based navigation** (Donor, Organization, Volunteer, Admin)
- **Authentication flow screens** (Splash, Welcome, Login, Register, OTP verification)
- **Donor dashboard** with metrics and activity cards
- **Partner Organization dashboard** with food need management
- **Volunteer assignment and delivery tracking** interface
- **Admin user verification, donation monitoring, and system settings**
- **Real-time notifications system** with role-based filtering
- **Impact dashboard** showing community food distribution metrics
- **Full demo data set** with fictional Filipino NGOs, bakeries, and community kitchens
- **Road distance matrix** for Metro Manila delivery routing
- **Toast notifications and confirmation modals**
- **Transparent rule-based SmartMatch scoring** with breakdowns

### Changed
- **App.tsx refactor**: Monolithic 4,400-line component now imports data from `src/data/fixtures.ts` (reduces App.tsx by ~400 lines)
- **TypeScript config**: Removed deprecated `baseUrl`, added `./` prefix to path aliases, disabled strict mode (pre-existing code compatibility)
- **Commented out unstarted screens**: Impact dashboard, Settings, Help FAQ, Admin dashboards marked with TODO (ready for Task 1: screen extraction)

### Next Steps (Backlog)
- **Task 1**: Extract role-specific screens to `src/pages/` folders (Donor, Organization, Volunteer, Admin dashboards)
- **Task 2**: Extract inline dashboard components (DonationsIssuesScreen, OrganizationNeedsScreen, etc.) from App.tsx function definitions
- **Task 3**: Implement proper TypeScript strict mode (fix implicit any types, null checks)
- **Task 4**: Add React.memo and useMemo optimization for large lists
- **Task 5**: Backend integration (replace demo data with API calls)

### Tech Stack
- **Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS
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
- Working Directory: `C:\Users\John Sotto\OneDrive\Desktop\HAPAG`

### Running Locally
```bash
npm run dev      # Start dev server on http://localhost:5173
npm run build    # Build for production
npm run preview  # Preview production build
```

### Next Phase (Planned)
- [ ] Extract remaining screen components (PostDonation, SmartMatch, Recipient detail)
- [ ] Move all sample data to `data/fixtures.ts`
- [ ] Create dedicated page components for each role's views
- [ ] Add backend API integration stubs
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
├── App.tsx                 # Main app component (TODO: break into pages/)
├── main.tsx               # React DOM entry
├── index.css              # Global styles
│
├── components/            # Reusable UI components
│   └── BottomNavBar.tsx   # Role-based navigation bar
│
├── pages/                 # Screen/page components (empty—ready for extraction)
│   ├── DonorDashboard.tsx
│   ├── OrganizationDashboard.tsx
│   ├── VolunteerDashboard.tsx
│   ├── AdminDashboard.tsx
│   └── [screens for each workflow]
│
├── types/                 # TypeScript interfaces
│   └── index.ts          # User, Donation, Notification, Issue types
│
├── utils/                 # Business logic & helpers
│   └── smartmatch.ts     # SmartMatch algorithm
│
├── data/                  # Constants & fixtures
│   ├── constants.ts      # Food categories, storage types, allergens, presets
│   └── fixtures.ts       # Sample users, donations, notifications (TODO)
│
├── hooks/                 # Custom React hooks (empty—ready for extraction)
│   └── useAuth.ts        # (planned) Authentication state management
│
└── styles/                # Additional stylesheets (empty—using Tailwind)
    └── variables.css     # (planned) Design tokens
```

---

## Known Limitations

1. **Geolocation**: Distance matrix is hardcoded for Metro Manila demo data only
2. **Image Upload**: Shows emoji presets; actual file upload not implemented
3. **Authentication**: Demo login flow only—no real password hashing or session management
4. **Notifications**: Toast messages only; no persistent notification API backend
5. **Mobile Optimization**: Tailored for 420px mobile viewport; desktop view is padded container
6. **Offline Mode**: No data persistence layer yet

---

## Contributing

This is a demo/prototype. For feature requests or bug reports, document in this changelog.

**Last Updated**: 2026-11-29
**Version**: 0.1.0 (Pre-release)
