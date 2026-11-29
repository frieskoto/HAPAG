# UI Copy & Layout Conventions

This document records the display names and layout patterns used across HAPAG screens so new work stays consistent with the existing UI.

---

## 1. Display names

| Role (code id) | Display name | Used for |
| --- | --- | --- |
| `donor` | **Shop** | Bakeries, restaurants, groceries and hotels that post surplus food |
| `organization` | **Organization** | Churches, NGOs, community kitchens and foundations that receive food |
| `volunteer` | **Volunteer** | Riders and transport volunteers who move food |
| `admin` | **Admin** | HAPAG operations and verification staff |

Rules:

- Use **Shop**, never "Donor", and **Organization**, never "Partner Org" / "Partner Organization", in any text a user can read.
- Internal identifiers are intentionally unchanged and must stay that way: the `Role` union (`'donor' | 'organization'`), `donorId`, `donorName`, `donorCity`, folder names (`src/pages/donor/`) and fixture ids (`user-donor-1`). Renaming display copy must not rename code.
- Where space is tight (role switchers, filter pills) use the short forms **Shop** / **Organization**; in sentences use the same words ("All Shops and Organizations undergo document verification").
- Data labels that pointed at the donating side read **Shop:** (for example in the donation detail header).

---

## 2. SmartMatch layout

`src/pages/organization/SmartMatchScreen.tsx` — the screen belongs to the **Organization** role. Shops never choose a recipient; posting broadcasts the offer to every verified organization and the first organization to accept reserves it.

- Matching direction: `calculateDonationMatches(org, donations, radiusKm)` in `src/utils/smartmatch.ts` scores each Shop offer against the signed-in organization (category 25, storage 20, capacity 20, distance 20, pickup readiness/deadline 15; total capped at 45 when a hard filter fails).
- The screen lists every `Available` / `Offered` donation — there is **no** donation selector on the Shop side anymore.
- Claimed donations continue in a **Scheduled Collections & Distribution** block at the bottom of the left column (status badge, View Details, Confirm Distributed). There is no separate Offers tab — SmartMatch is the single place an organization claims and tracks offers.
- Desktop uses a two-column grid: `lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]`.
  - **Left:** ranked Shop offers, one stacked card per donation (`space-y-2.5`), each with `Offer Details` and `Claim / Accept Offer`.
  - **Right:** the map panel, `lg:sticky lg:top-4`, containing the map header, the radius slider, and the map itself. Maps stay on the right on every screen.
- The search radius is a **range slider inside the map panel** (one step per admin-configured radius in `radiusSteps`, default 3 / 5 / 10 km). Buttons for individual radii, and any duplicate "Expand to …" link, are not used.
- The map is the largest element on the screen (`h-[60vh] min-h-[400px]`, `lg:h-[calc(100vh-260px)]`).
- On mobile the map panel comes first (`order-1 lg:order-2`) and the ranked offers second, so the map stays prominent on a phone.

---

## 3. Home screen layout (all roles)

`src/pages/donor/DonorDashboard.tsx`, `src/pages/organization/OrganizationDashboard.tsx`, `src/pages/volunteer/VolunteerDashboard.tsx`, `src/pages/admin/AdminDashboard.tsx`

Every role's first tab is labelled **Home** (admin included — its tab id stays `dashboard`) and all four home screens share one layout so switching roles does not feel like switching products:

- Desktop (`xl` and up) is a two-column grid, `xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]`.
  - **Left:** the profile/hero panel and the summary cards.
  - **Right:** the location map in its own card (`rounded-3xl`), with a two-line header (title + radius caption) and a `Select a pin for details` pill.
- The map is the largest element: `h-[55vh] min-h-[360px] max-h-[560px]`, `xl:h-[72vh] xl:min-h-[520px] xl:max-h-[760px]`.
- Keep every existing card when porting content between homes; move panels, do not delete them.
- Below `xl` the columns stack and the map card follows the content, as on Shop home.
- One map per home, on the right: Volunteer home merges its active-delivery and available-pickup pins into a single route map; Admin home keeps the platform overview map in the right-hand panel (it was previously below the cards).
- Home titles: "Admin Home" for the admin role; other homes lead with the user/business/organization name.

## 4. Alerts (Notifications)

`src/pages/shared/NotificationsScreen.tsx`

- Title is "Notifications"; navigation still labels the tab **Alerts**.
- Rows span the full content width — no `max-w-*` cap on the screen.
- Every row is a full-width card with a dismiss **×** control.
- Header actions: **Mark all read** (keeps items) and **Clear all** (removes the alerts visible to the current role only; other roles' items are preserved in `App.tsx`).
- An empty list shows the "No alerts right now" state.

---

## 5. Profile and Settings

`src/pages/shared/ProfileScreen.tsx`, `src/pages/shared/SettingsScreen.tsx`

- Sections span the full content width; do not reintroduce `max-w-xl` on these screens.
- Each settings entry stays a full-width row/button inside a single grouped card.

---

## 6. Safety notices

Safety copy is presented unboxed, after the primary content:

| Location | Placement |
| --- | --- |
| Post Donation form | Certification checkbox and text sit **below** the "Post Donation & Notify Organizations" button, as a plain notice (no card, border or tinted panel) |
| Donation detail | "Food Safety & Handling Details" sits **below** "Live Donation Tracking & Audit Log", as a plain section; the "Report Food Safety or Delivery Concern" button stays last |
| Demo & food safety notice | Shown only on the Help & FAQs screen, as the last block below the FAQ list — there is no app-wide footer |

The certification checkbox still drives `validateDonationSafety` — moving the notice must not change validation behaviour.

---

## 7. Visual system

Tokens live as CSS custom properties in `src/index.css` (`@layer base`), shared classes in `@layer components`.

The palette splits 60 / 20 / 10 / 10.

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F8FAFC` | Page, map-panel surroundings (60%) |
| `--card` | `#FFFFFF` | Cards, inputs, bottom sheets (60%) |
| `--line` | `#E2E8F0` | Hairline borders and dividers (60%) |
| `--ink` | `#1E3A5F` | Primary text and headings (20%) |
| `--muted` / `--faint` | `#64748B` / `#94A3B8` | Secondary and tertiary text |
| `--sapphire` / `--sapphire-deep` | `#1E3A5F` / `#16304F` | Home hero panels / sidebar and mobile header (20%) |
| `--sapphire-mid` | `#3B6EA5` | Secondary buttons, map routes, positive states (20%) |
| `--ice` / `--ice-soft` | `#DBEAFE` / `#EFF6FF` | Active highlights, SmartMatch info panels, trust badges (20%) |
| `--terracotta` / `--terracotta-deep` | `#DC4C3E` / `#C43F32` | Primary action only — Post Donation, Accept Offer, Confirm Pickup/Delivery (10%) |
| `--blush` | `#FEF2F2` | Accepted offers, urgent deadline surfaces (10%) |
| `--marigold` | `#E59F1C` | SmartMatch recommendations, volunteer route markers, pending verification (10%) |
| `--cream` | `#FFFBEB` | Pending and priority reminder surfaces (10%) |

Type: **Bricolage Grotesque** for headings, section titles and figures; **Instrument Sans** for body and controls. Use `.num` for any number that sits in a column (metrics, counts, scores) and `.ref` for reference codes.

Surfaces:

- `.surface` — the only card: white, 1px line border, 14px radius, no shadow. Interactive cards may darken the border on hover; do not add shadows back.
- Metrics belong in **one** bordered block with internal dividers, not four separate floating cards.
- `.ticket` + `.perf` — the signature: 3px status rail on the left, dashed rule above the action row. Set the rail with `style={{ '--rail': color }}`.
- Avoid gradients, emoji in headings or status pills, ALL-CAPS labels, and middot-joined meta strings.

## 8. Checklist for new screens

1. Use the display names table above; keep code identifiers untouched.
2. Prefer full-width content sections; add a max width only for focused forms that genuinely need one.
3. Reuse the existing cards, colour tokens (`#1E3A5F`, `#3B6EA5`, `#DBEAFE`, `#EFF6FF`, `#DC4C3E`, `#E59F1C`, `#FFFFFF`, `#F8FAFC`, `#E2E8F0`) and `cursor-pointer` / `focus-visible:ring-*` treatments.
4. Place safety or demo disclaimers below the working content, unboxed.
5. Log behaviour changes in `CHANGELOG.md` and update `README.md` when role names or flows change.
