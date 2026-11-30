# HAPAG: Smart Food Donation Mobile App

> **Walang Sobrang Pagkain Kung May Nangangailangan.**
> *"No Food is Wasted When There is Someone in Need."*

HAPAG is a mobile-first web application that connects Shops (bakeries, restaurants, grocers) with verified community organizations, NGOs, and churches across the Philippines. Every posted offer is broadcast to all verified organizations in range, and SmartMatch ranks those offers for each organization so it can claim what it can store, collect and distribute.

## 🎯 Key Features

### **SmartMatch Algorithm**
Ranks each Shop offer on the board for the signed-in organization based on:
- **Category & storage fit** (the organization's accepted categories and Ambient/Chilled/Frozen capacity)
- **Community impact** (organizations serving more people score higher)
- **Distance & delivery time** (balances proximity with deadline realism)
- **Storage & category compatibility** (ensures food safety alignment)
- **Capacity availability** (respects storage limits)

Transparent scoring breakdown shown to all users.

### **Role-Based Workflows**

#### 🏪 Shops
- Post surplus food with photo, quantity, expiry, allergen & storage info
- Every post is broadcast to all verified organizations in range — Shops never pick the recipient
- Real-time tracking from pickup to community distribution
- Impact dashboard showing servings reached, families helped

#### 🤝 Organizations
- SmartMatch ranks incoming Shop offers (3–10 km radius slider, admin-configurable)
- Specify food needs, storage capacity, pickup availability
- Accept/decline offers; schedule pickups with volunteer drivers
- Confirm receipt and log distribution to beneficiaries

#### 🚚 Volunteer Drivers
- Accept nearby pickup & delivery tasks
- Real-time navigation to donor → recipient
- Photo confirmation of pickup & delivery condition
- Delivery history with photo-verified completions

#### 👨‍💼 Administrators
- Verify donors, organizations, volunteers (document review)
- Monitor food safety compliance & issue reports
- Oversee system-wide donation flows & impact metrics
- Manage platform settings & user suspensions

### **Food Safety First**
- Expiration date validation (blocks expired items)
- Allergen tracking (8 common allergens pre-defined)
- Storage requirement verification
- Document verification (DTI, DSWD, barangay endorsement)
- Issue escalation to food safety review team

### **Philippine-Localized Demo**
- 8 fictional sample users across all roles
- Realistic Metro Manila locations & travel times
- Sample NGOs: Pasay Community Kitchen, Hope Foundation, San Lorenzo Church
- Sample donors: Panaderya ni Aling Nena, Kusina Express, Daily Bread Bakery
- Full demo data workflow showing posting → matching → pickup → distribution

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ (tested with v26.13.1)
- **npm** v7+ (tested with 11.20.0)

### Installation
```bash
# Clone the repository
git clone https://github.com/frieskoto/HAPAG.git
cd HAPAG

# Install dependencies
npm install

# Start dev server
npm run dev
```

**Dev server** opens at `http://localhost:5173`

### Build for Production
```bash
npm run build      # Outputs to dist/
npm run preview    # Test production build locally
```

---

## 📱 Project Structure

```
HAPAG/
├── index.html              # HTML entry point
├── vite.config.ts          # Vite bundler config
├── package.json            # Dependencies & scripts
├── tsconfig.json           # TypeScript config
├── tailwind.config.js      # Tailwind CSS config (if used)
│
├── README.md               # This file
├── CHANGELOG.md            # Version history & feature tracking
├── docs/                   # UI copy & layout conventions
│
└── src/
    ├── App.tsx             # Main app component (4,400 lines—TODO: extract)
    ├── main.tsx            # React entry point
    ├── index.css           # Global styles
    │
    ├── components/         # Reusable UI components
    │   └── BottomNavBar.tsx
    │
    ├── pages/              # Screen components grouped by role
    │   ├── donor/
    │   ├── organization/   # incl. SmartMatchScreen.tsx (org-side ranking)
    │   ├── volunteer/
    │   ├── admin/
    │   └── shared/
    │
    ├── types/              # TypeScript interfaces
    │   └── index.ts
    │
    ├── utils/              # Business logic
    │   └── smartmatch.ts
    │
    ├── data/               # Constants & sample data
    │   └── constants.ts
    │
    ├── hooks/              # Custom React hooks (placeholder)
    │
    └── styles/             # Additional stylesheets (placeholder)
```

---

## 🎨 Design System

### Colors (CSS custom properties in `src/index.css`)

The palette is a 60 / 20 / 10 / 10 split.

**60% — dominant base (white & soft neutral)**
- **Soft Cloud White** `#F8FAFC`: app background and quiet panels (`--paper`)
- **Pure Card White** `#FFFFFF`: cards, inputs, bottom sheets, reading surfaces (`--card`)
- **Light Slate Border** `#E2E8F0`: hairline borders and dividers (`--line`)

**20% — secondary structure (deep sapphire & ice blue)**
- **Deep Sapphire Slate** `#1E3A5F`: navigation structure, hero panels, mobile header, headings (`--sapphire`)
- **Soft Ice Blue** `#DBEAFE` / `#EFF6FF`: active tab highlights, SmartMatch info panels, map routes, trust/verification badges, secondary buttons (`--ice`, `--ice-soft`)

**10% — primary action accent (warm terracotta coral)**
- **Warm Terracotta Coral** `#C44738` (hover `#C43F32`): Post Donation, Accept Offer, Confirm Pickup/Delivery, urgent collection-deadline badges (`--terracotta`)
- **Soft Blush Tint** `#FEF2F2`: urgent deadline surfaces (`--blush`)

**10% — secondary highlight accent (warm marigold honey)**
- **Warm Marigold Honey** `#E59F1C`: SmartMatch recommendation badges, volunteer route markers, pending verification alerts (`--marigold`)
- **Soft Cream-Gold Tint** `#FFFBEB`: pending / priority reminder surfaces (`--cream`)

Text is Deep Sapphire Slate `#1E3A5F`, muted `#64748B`, faint `#64748B`.

### Typography
- **Headings and figures**: Bricolage Grotesque (500/600/700), tight tracking, tabular numerals via `.num`
- **Body and UI**: Instrument Sans (400/500/600), 11–14px
- **Numbers**: metrics, references and counts always tabular so columns line up

### Surfaces
- One `.surface` card: white, 1px `#E2E8F0` border, 14px radius, no drop shadow; elevation only on hover
- `.ticket` + `.perf` mark donation and offer cards with a status rail and a dashed perforation above the action row
- No gradients, no emoji in chrome, no ALL-CAPS eyebrows; section labels are 11–12px sentence-case

### Mobile Viewport
- **Target**: 420×840px (iPhone 12/13 dimensions)
- **Desktop**: Padded container with status bar simulation
- **Bottom Navigation**: Role-specific tab bar (always visible)

---

## 🧭 UI Naming & Layout Conventions

- **Display names**: *Shop* (donor role), *Organization* (partner org role), *Volunteer*, *Admin* — internal role ids stay `donor` / `organization`.
- **SmartMatch**: lives in the Organization role — ranked Shop offers stack on the left, the map panel stays on the right with the radius slider inside it, and the map comes first on mobile. Shops never choose the recipient.
- **Home**: every role's first tab is **Home** (admin's tab id stays `dashboard`) and every home screen uses the same layout — content cards in the left column, one large map card on the right (stacked below the cards on small screens).
- **Alerts**: full-width notification rows with a per-item dismiss (×) and a **Clear all** action for the current role.
- **Profile & Settings**: sections span the full content width.
- **Safety notices**: post-donation certification sits below the submit button; donation-detail safety details sit below the audit log; the demo/safety notice lives inside the Help & FAQs screen.

Full details: [docs/ui-copy-and-layout.md](docs/ui-copy-and-layout.md)

---

## 🔄 Demo Walkthrough

### For Shops
1. **Role Switcher**: Top header "Shop" button
2. **Home Tab**: View posted donations & nearby organizations
3. **Post Donation**: "Post Surplus Food Donation" button
   - Select food type, fill qty/expiry, confirm food safety checklist
   - System blocks expired items
   - Posting broadcasts the offer to every verified organization in range — the Shop never picks the recipient
4. **My Donations**: Track status (Posted → Broadcast → Accepted by an organization → Scheduled → Distributed)
5. **Impact Report**: See community impact (servings, families, monthly/yearly trends)

### For Organizations
1. **Home Tab**: View current food need urgency, storage capacity and nearby available donations
2. **SmartMatch Tab**: Ranked Shop offers on the left, large map panel on the right
   - Drag the in-map radius slider (3 / 5 / 10 km) to widen the search
   - See the scoring breakdown (category, storage, capacity, distance, pickup readiness)
   - Claim / accept an offer — the first claim reserves it
   - Claimed offers move to **Scheduled Collections & Distribution** on the same screen (confirm distribution there)
3. **Discover Tab**: Browse every available donation nearby (opened from the Organization home button)
4. **Schedule Pickup**: Select volunteer driver, confirm date/time
5. **Confirm Receipt**: Log food condition, distribution confirmation

### For Volunteers
1. **Home Tab**: View assigned deliveries & earning summary
2. **Assignments Tab**: Accept/reject upcoming pickups
   - See pickup location, recipient, food type, travel distance
3. **Activities Tab**: History of past deliveries with photo proof and completion status

### For Admins
1. **Home**: System-wide stats (users, donations, issues) with the platform overview map in the right-hand panel
2. **Users Tab**: Verify pending shop/org registrations
   - Review uploaded documents
   - Approve or reject
3. **Donations Tab**: Monitor active flows & food safety issues
4. **Reports Tab**: Impact dashboard (all organizations, all donations)
5. **Settings Tab**: Adjust SmartMatch radius defaults

---

## 🔐 Authentication

**Demo Mode**: Pre-logged users by role. Click "Auth Flow" in header to see:
- Welcome screen (features overview)
- Role selection (Shop, Organization, Volunteer)
- Registration form (sample validation)
- Login screen (pre-filled demo accounts)
- Password reset flow
- Email OTP verification

**Production Note**: Currently demo-only. Real implementation requires:
- Backend auth service (OAuth2 / JWT)
- Password hashing
- Email verification
- Document upload to secure storage

---

## 📊 Data Model

### User Roles
```typescript
type Role = 'donor' | 'organization' | 'volunteer' | 'admin';

interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  city: string;
  verified: boolean;
  verificationStatus: 'Verified' | 'Pending' | 'Rejected';
  suspended: boolean;
  // Role-specific fields...
}
```

### Donation Lifecycle
```
Available → Offered → Accepted → Scheduled for Pickup → Distributed
                 ↓ (decline)
              Available (re-queued)
```

### SmartMatch Scoring (100 points, organization side)
Each Shop offer is scored for the signed-in organization:
- Category Match: **25 pts**
- Storage Compatibility: **20 pts**
- Capacity Fit: **20 pts**
- Distance & Travel Time: **20 pts**
- Pickup Readiness & Deadline: **15 pts**

**Hard Filters**: An offer's total is capped at 45 when its category, storage requirement or quantity does not fit the organization. Offers outside the selected radius stay listed but cannot be claimed.

---

## 🧪 Testing Demo Data

### Sample Shops
- **Aling Nena Bautista** (Panaderya ni Aling Nena, Makati) — Verified
- **Chef Ramon Mendoza** (Kusina Express, Taguig) — Verified
- **Maria Clara Santos** (Daily Bread Bakery, Pasay) — Pending verification

### Sample Organizations
- **Pasay Community Kitchen** (150 people served, Urgent) — Verified
- **San Lorenzo Church** (20 people, Low need) — Verified
- **Hope Foundation** (300 people, Moderate) — Verified
- **Tahanan ng Pag-asa Shelter** (95 people, Urgent) — Pending

### Sample Donations
1. **HPG-2026-0842** (100 pcs Bread) — Available for SmartMatch
2. **HPG-2026-0839** (60 meal boxes) — Scheduled for pickup
3. **HPG-2026-0831** (80 packs bread) — Distributed (past transaction)

---

## 🛠 Development Roadmap

### Phase 1 (Current) ✅
- [x] Mobile-first UI prototype
- [x] Demo data & workflows
- [x] SmartMatch algorithm
- [x] Role-based navigation
- [x] Food safety validation

### Phase 2 (Planned)
- [ ] Extract screen components from monolithic App.tsx
- [ ] Move sample data to `data/fixtures.ts`
- [ ] Create custom hooks (`useAuth`, `useDonation`, `useNotification`)
- [ ] Add backend API integration stubs
- [ ] Implement real geolocation & Google Maps routing
- [ ] Image upload handler (AWS S3 or similar)

### Phase 3 (Future)
- [ ] Real authentication (Firebase Auth or custom backend)
- [ ] Database schema (PostgreSQL, Firebase Firestore)
- [ ] Push notifications
- [ ] SMS alerts for time-sensitive pickups
- [ ] Multi-language support (Filipino/English)
- [ ] Dark mode
- [ ] Offline sync capability
- [ ] Admin dashboard (separate web app)
- [ ] Analytics & reporting

---

## 📝 Notes for Developers

### Tech Stack Choices
- **React 18+**: Component reusability & state management
- **TypeScript**: Type safety across large codebase
- **Tailwind CSS**: Utility-first, mobile-first responsive design
- **Vite**: Fast build, instant HMR for development
- **lucide-react**: Lightweight, consistent icon system

### Code Conventions
- Component files: PascalCase (e.g., `DonorDashboard.tsx`)
- Utility/hook files: camelCase (e.g., `smartmatch.ts`)
- Color references: Tailwind classes preferred; use CSS variables for brand colors
- Comments: Document non-obvious business logic (SmartMatch scoring, food safety rules)

### Common Patterns
- **Role Switching**: Demo feature only; production auth replaces this
- **Demo Toast**: 3.4s auto-dismiss notification
- **Validation**: Food safety (expiry), form fields, capacity checks
- **State Management**: React hooks (useState, useMemo, useEffect) only; no Redux needed yet

---

## 🤝 Contributing

This is a demonstration project for the HAPAG platform. To add features:

1. Document changes in `CHANGELOG.md`
2. Extract large components into `/pages` or `/components`
3. Add TypeScript interfaces to `/types`
4. Add business logic to `/utils`
5. Keep `App.tsx` focused on state & routing (target: <1,500 lines)

---

## 📄 License

**Bayanihan / Open Community**  
This project embodies the Filipino spirit of *bayanihan* (communal unity).  
Use, modify, and share freely for charitable food donation purposes.

---

## 📞 Contact & Support

**Project**: HAPAG Smart Food Donation Platform  
**Demo Website**: http://localhost:5173 (local dev)  
**Demo Date**: 2026-11-29  
**Version**: 0.1.0 (Pre-release prototype)

---

**Last Updated**: 2026-11-29  
**Maintainer**: frieskoto  
**Status**: Active Development 🚀

### Unified local demo flows (2026-11-30)
All roles share account/profile/settings controls and the same card, form, button, and labeling conventions. Profile edits and unread-badge preferences persist in this browser. Local demo login selects the entered saved email; it is not production authentication and sends no email. New profiles await sample Admin review.

Posting supports editable pickup city/area/address, quantity/unit and estimated servings, storage/allergens, and actual safe collection dates. Claims use shared eligibility and reserve capacity in estimated servings. Pickup schedules require verified available volunteers and valid times. Historical sample listings may now show expired/unclaimable reasons rather than bypassing the real clock; post a fresh donation to test the active flow.

Impact reports use completed records and real calendar filters, with missing-date limitations disclosed. Backup for the version before this pass: `.backups/unified-flows-20261130/before.zip`; the adjacent `restore.ps1` restores it and preserves replaced files separately. The original pre-look backup is also retained.
### Browser navigation and adaptive layout
Pages now have named role URLs, working browser Back/Forward, direct links, and browser titles. Real navigation anchors support opening a page in a new tab. Desktop/sidebar and mobile/bottom navigation share names and semantic icon colors. Single-column pages are centered; dashboards expand with the viewport. See [docs/browser-routes.md](docs/browser-routes.md) for the route/file map and production SPA fallback requirement.
