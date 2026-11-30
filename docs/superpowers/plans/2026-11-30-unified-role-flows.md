# Unified role flows implementation plan

**Goal:** Consistent usable screens and truthful adjustable options across Shop, Organization, Volunteer, and Admin.
**Approved scope:** User requested overall cleanup, profile/settings consistency, and logic review/fixes for posting and matching.
**Backup:** .backups/unified-flows-20261130/before.zip preserves the previous look and workflows; previous backup is retained.

## Design
Reuse navy structure, coral primary actions, ice selected states, marigold recommendations, flat14px cards, sentence-case labels,44px controls, and consistent form labels/fields. Keep task-specific information and maps. Replace decorative emoji/implementation jargon; do not claim unavailable backend services.

## Tasks
- [x] Posting/scheduling: actual clock, adjustable structured dates/options/addresses, validated safe time ordering and eligible volunteers; regression tests.
- [x] Matching: one eligibility rule across ranking, discovery, detail and App; respect account state, compatibility, capacity/reservations, deadlines/radius; regression tests.
- [x] Account: editable validated profile saved to current user, persistent per-user alert preference, meaningful labels and consistent layout.
- [x] App guards: correct roles/ownership/status transitions; scope notification operations to current role, prevent stale duplicate claims, validate admin radius options.
- [x] Unify remaining role pages and nav with shared surfaces/forms/buttons; retain existing demo authentication boundaries.
- [x] Build, tests, source diff review, backup restore verification; report browser/lint tooling limits honestly.

No dependencies, production authentication, payment, external service, or publishing changes.

## Verification outcome
- Production build and TypeScript passed; 97 tests passed across12 files.
- Matching eligibility tests also passed under UTC and America/Los_Angeles; matching legacy dates explicitly use Philippine time.
- Independent reviews identified and corrected account-identity and sample-role-label issues; final domain guard wiring reviewed.
- Both backup archive hashes are unchanged. Exact restore script tested in an isolated temporary project, including preservation/removal-from-active-source of a file created after the snapshot.
- Lint cannot initialize because installed typescript-eslint rejects TypeScript7. No dependency changes made.
- No rendered QA claim: native browser connection and headless screenshot attempts remain unavailable in this environment.