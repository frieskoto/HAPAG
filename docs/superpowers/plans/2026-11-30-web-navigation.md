# Web navigation and viewport implementation plan

**Goal:** Real named browser URLs backed by existing page modules, window-responsive layouts, and consistent semantic icon/text colors.
**Backup:** .backups/web-routes-20261130-221838/before.zip (restore instructions alongside it).

## Design
Keep the existing real page files. Role route modules describe readable resource paths; one History API hook owns location state. Paths use shop/organization/volunteer/admin names and kebab-case resource/action segments. Tabs are anchors supporting modifier clicks, refresh, direct links, and browser history. Unknown routes display a real recovery screen.

Use a full-browser shell: desktop sidebar at1024px+, tablet/mobile bottom navigation, safe-area spacing, independently scrollable sidebar on short windows, min-width-zero columns and map heights bounded by dynamic viewport height. Keep focused forms readable at wider desktop widths.

Semantic color: coral primary/food actions, blue information/navigation, green completion, amber caution, burgundy destructive/error states. Always retain text/icon labels.

## Tasks
- [x] Add role route registry, parser/builder/history hook, document titles and regression tests.
- [x] Integrate App state/navigation, real page fallback/back behavior, missing detail routes and deep-link resource recovery.
- [x] Convert nav to anchors with shared names and semantic icon colors; adapt shell and page layouts to actual viewport.
- [x] Verify build/tests, route fallback HTTP, history semantics, source review, backup integrity, and report renderer/tooling limits.

No package changes or external publishing.

## Verification outcome
- Production build/TypeScript passed;169 tests passed in16 files, including13 actual-App SSR route checks, parser/history tests, and modified-click behavior.
-30 registered screen source references verified on disk.
- Built production preview returned the application bundle for Shop post, Organization settings, Volunteer assignments, and Admin platform settings deep links. The temporary server was stopped.
- Corrected direct Organization registration type mismatch with a failing-then-passing integration assertion; corrected root-with-query replacement with a failing-then-passing history test.
- Centered single-column pages per the latest user instruction; multi-column dashboards retain workspace width.
- Backup archive SHA256 unchanged:412692E126766BAF5CA689AED72EAC42EFFE8EC04C14884D459B9923DFF248B3.
- Native browser control remains unavailable (native pipe os error2), so live resizing/screenshots were not verified. Existing TypeScript7 ESLint parser incompatibility remains unchanged; no dependencies changed.