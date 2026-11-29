# Donor Home Map Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make donor Home a responsive summary-and-map overview, with donation management remaining in My Donations.

**Architecture:** Restructure `DonorDashboard` into a left summary panel and a large right-side `MapView` at `xl` widths, with the summary stacked above the map below `xl`. Remove only the Home activity list and SmartMatch spotlight; keep the My Donations screen and dedicated SmartMatch navigation/screen unchanged.

**Tech Stack:** React 19, TypeScript 7, Tailwind CSS 4, Vitest, Vite 8.

**Spec:** `docs/superpowers/specs/2026-11-29-donor-home-map-layout-design.md`

## Global Constraints

- Home no longer renders Recent Donation Activities or the SmartMatch spotlight.
- My Donations continues to display and manage donation cards.
- At `xl` widths and wider, the main map is clearly visible beside the greeting, CTA, and metrics and is at least 420px tall.
- Below `xl`, the summary and map stack without horizontal overflow.
- The dedicated SmartMatch screen and navigation remain unchanged.

## Review Focus

- 375px mobile: verify the summary and map stack, map remains usable, and there is no horizontal overflow.
- 1279px just below `xl`: verify the layout remains stacked.
- 1280px at `xl`: verify the map moves beside the summary and reaches at least 420px tall.
- 1920px wide desktop: verify both columns use space without overflow or clipping.
- No donations: verify zero-value metrics and the location map still render without empty listing panels.

---

### Task 1: Refocus donor Home around the summary and map

**Files:**
- Create: `src/pages/donor/__tests__/DonorDashboard.test.tsx`
- Modify: `src/pages/donor/DonorDashboard.tsx`
- Modify: `src/App.tsx` — remove obsolete Home-only `onViewDonation` and `onOpenSmartMatch` props.

**Interfaces:**
- Consumes: Existing donor, donation, organization, map, and navigation data.
- Produces: `DonorDashboardProps` without `onViewDonation` or `onOpenSmartMatch`; Home still receives and displays donation metrics and nearby locations.

- [ ] **Step 1: Write a failing Home rendering test**

Add a Vitest test named `renders the donor summary and map without home activity or SmartMatch panels`. Render `DonorDashboard` with `renderToStaticMarkup`, `donations={[]}`, and `MapView` stubbed to render a `data-testid="map-view"` placeholder. Assert the HTML contains the Post Surplus Food Donation action, Total Posted with a zero value, and the map placeholder, and does not contain Recent Donation Activities or SmartMatch Ready for Assorted Bread. This also covers the no-donations state.

- [ ] **Step 2: Run the test to confirm the current Home fails it**

Run: `npm test -- src/pages/donor/__tests__/DonorDashboard.test.tsx`

Expected: FAIL because the current Home still renders both removed panels.

- [ ] **Step 3: Implement the responsive Home layout**

In `DonorDashboard.tsx`, remove the activity list, SmartMatch spotlight, and now-unused `DonationCard`, `onViewDonation`, and `onOpenSmartMatch` references. Arrange the greeting and CTA above the metrics in the left panel, with the existing nearby-organizations map on the right at `xl` and wider; give the map at least 420px height. Stack the summary above the map below `xl`. Remove the obsolete `onViewDonation` and `onOpenSmartMatch` props from the `DonorDashboard` call in `App.tsx`; leave the dedicated SmartMatch screen and its navigation behavior unchanged.

- [ ] **Step 4: Run the focused test and full checks**

Run the focused Vitest test, `npm test`, and `npm run build`; all must pass.

- [ ] **Step 5: Verify the user-facing behavior in the browser**

Check 375px, 1279px, 1280px, and 1920px viewports for the layout described in Review Focus. Confirm My Donations still shows donation cards and that the SmartMatch navigation still opens its screen.
