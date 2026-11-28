# HAPAG: Smart Food Donation Mobile App

> **Walang Sobrang Pagkain Kung May Nangangailangan.**
> *"No Food is Wasted When There is Someone in Need."*

HAPAG is a mobile-first web application that connects food donors (bakeries, restaurants, grocers) with verified community organizations, NGOs, and churches across the Philippines using intelligent SmartMatch routing and food safety compliance.

## 🎯 Key Features

### **SmartMatch Algorithm**
Intelligently pairs surplus food donations with recipient organizations based on:
- **Urgency of need** (organizations flagged as Urgent get priority)
- **Community impact** (organizations serving more people score higher)
- **Distance & delivery time** (balances proximity with deadline realism)
- **Storage & category compatibility** (ensures food safety alignment)
- **Capacity availability** (respects storage limits)

Transparent scoring breakdown shown to all users.

### **Role-Based Workflows**

#### 🏪 Food Donors
- Post surplus food with photo, quantity, expiry, allergen & storage info
- Automatic SmartMatch recommendation (3–10 km radius, expandable)
- Real-time tracking from pickup to community distribution
- Impact dashboard showing servings reached, families helped

#### 🤝 Partner Organizations
- Browse available donations or receive SmartMatch offers
- Specify food needs, storage capacity, pickup availability
- Accept/decline offers; schedule pickups with volunteer drivers
- Confirm receipt and log distribution to beneficiaries

#### 🚚 Volunteer Drivers
- Accept nearby pickup & delivery tasks
- Real-time navigation to donor → recipient
- Photo confirmation of pickup & delivery condition
- Delivery history & performance ratings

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
# Clone or navigate to project
cd C:\Users\John\ Sotto\OneDrive\Desktop\HAPAG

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
│
└── src/
    ├── App.tsx             # Main app component (4,400 lines—TODO: extract)
    ├── main.tsx            # React entry point
    ├── index.css           # Global styles
    │
    ├── components/         # Reusable UI components
    │   └── BottomNavBar.tsx
    │
    ├── pages/              # Screen/page components (ready for extraction)
    │   ├── DonorDashboard.tsx
    │   ├── PostDonation.tsx
    │   ├── SmartMatch.tsx
    │   └── [other screens]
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

### Colors (Tailwind-based)
- **Primary**: `#1B4332` (dark green, trust & sustainability)
- **Secondary**: `#E85D04` (orange, urgency & action)
- **Accent**: `#F48C06` (bright orange, SmartMatch highlights)
- **Background**: `#FDFBF7` (off-white, clean)
- **Neutral**: `#F3ECE1` (light beige, borders & secondary surfaces)

### Typography
- **Font Family**: System fonts (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`)
- **Headings**: Extrabold (font-weight 800+)
- **Body**: Regular/semibold at 11–12px
- **UI Elements**: Bold at 10–11px

### Mobile Viewport
- **Target**: 420×840px (iPhone 12/13 dimensions)
- **Desktop**: Padded container with status bar simulation
- **Bottom Navigation**: Role-specific tab bar (always visible)

---

## 🔄 Demo Walkthrough

### For Donors
1. **Role Switcher**: Top header "Donor" button
2. **Home Tab**: View posted donations & SmartMatch readiness
3. **Post Donation**: "Post Surplus Food Donation" button
   - Select food type, fill qty/expiry, confirm food safety checklist
   - System blocks expired items
4. **SmartMatch Tab**: View matched organizations (3–10 km radius slider)
   - See scoring breakdown (urgency, people served, distance, storage, capacity)
   - Send offer to top match
5. **My Donations**: Track status (Posted → Offered → Accepted → Scheduled → Delivered → Distributed)
6. **Impact Report**: See community impact (servings, families, monthly/yearly trends)

### For Organizations
1. **Home Tab**: View current food need urgency, storage capacity
2. **Discover Tab**: Browse available donations nearby
3. **Offers Tab**: See SmartMatch offers directed to you
   - Accept (books the donation)
   - Decline (re-opens to next match)
4. **Schedule Pickup**: Select volunteer driver, confirm date/time
5. **Confirm Receipt**: Log food condition, distribution confirmation

### For Volunteers
1. **Home Tab**: View assigned deliveries & earning summary
2. **Assignments Tab**: Accept/reject upcoming pickups
   - See pickup location, recipient, food type, travel distance
3. **Activities Tab**: History of past deliveries with ratings

### For Admins
1. **Dashboard**: System-wide stats (users, donations, issues)
2. **Users Tab**: Verify pending donor/org registrations
   - Review uploaded documents
   - Approve or reject
3. **Donations Tab**: Monitor active flows & food safety issues
4. **Reports Tab**: Impact dashboard (all organizations, all donations)
5. **Settings Tab**: Adjust SmartMatch radius defaults

---

## 🔐 Authentication

**Demo Mode**: Pre-logged users by role. Click "Auth Flow" in header to see:
- Welcome screen (features overview)
- Role selection (Donor, Organization, Volunteer)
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
Available → Offered → Accepted → Scheduled for Pickup → Picked Up → Delivered → Distributed
                 ↓ (decline)
              Available (re-queued)
```

### SmartMatch Scoring (100 points)
- Urgency of Need: **30 pts**
- People Served & Impact: **25 pts**
- Distance & Travel Time: **20 pts**
- Category & Storage Fit: **15 pts**
- Capacity & Collection Readiness: **10 pts**

**Hard Filters**: Items scoring below 45 if any single incompatibility (category, storage, capacity).

---

## 🧪 Testing Demo Data

### Sample Donors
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
**Maintainer**: John Sotto  
**Status**: Active Development 🚀
