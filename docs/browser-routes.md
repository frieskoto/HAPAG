# Browser routes and responsive layout

Routes are grouped into real role modules under `src/routes/`. Each definition names the existing screen source file in `src/pages/`; screen implementations are not duplicated. `src/routes/registry.ts` collects the screen owners, `navigation.ts` parses/builds URLs and page titles, `history.ts` handles browser entries, and `src/hooks/useAppNavigation.ts` connects location to React. Internal `donor` IDs remain unchanged; public paths say `shop`.

| Page | URL example |
| --- | --- |
| Shop home | `/shop/home` |
| My donations | `/shop/donations` |
| Post surplus food | `/shop/donations/new` |
| Donation detail | `/shop/donations/:id` |
| Schedule pickup | `/shop/donations/:id/schedule` |
| Organization matches | `/organization/smart-match` |
| Discover | `/organization/discover` |
| Needs and capacity | `/organization/needs` |
| Volunteer assignments | `/volunteer/assignments` |
| Volunteer activity | `/volunteer/activity` |
| Admin users | `/admin/users` |
| Admin platform configuration | `/admin/platform-settings` |
| Account preferences | `/{role}/settings` |
| Profile / alerts / help / impact | `/{role}/profile`, `/{role}/alerts`, `/{role}/help`, `/{role}/impact` |
| Demo account selection | `/welcome`, `/login` |
| Registration | `/register/role`, `/register/shop`, `/register/organization`, `/register/volunteer` |

Role segments are `shop`, `organization`, `volunteer`, and `admin`. IDs are URL-encoded and validated. Invalid paths or unavailable records show a recovery page. Account preferences and Admin platform settings are different routes. Page titles identify the screen, role, and HAPAG.

Navigation anchors preserve normal browser modifiers and open-in-new-tab behavior. Ordinary clicks update one History API entry for the final page transition. Browser Back/Forward restores route state; a direct-link Back action falls back to the appropriate parent page rather than navigating outside the app. The bare root redirects to the remembered role home without an extra history entry.

## Hosting
Vite dev and preview support SPA fallback. A production web host must serve `index.html` for application paths such as `/shop/profile` while serving `/assets/*` and public files normally. Client-side not-found screens do not change the server HTTP status. This change does not deploy or configure a remote host.

## Window-sized layout
- Desktop sidebar appears at1024px and scrolls independently in short windows.
- Tablet and phone use bottom navigation with safe-area padding; main content reserves space beneath it.
- Home and matching maps use dynamic-viewport height clamps rather than fixed phone frames.
- Single-column forms, settings, alerts, and detail pages are centered with `.single-panel`; multi-column dashboards use the available width.
- Semantic icon/text roles: coral for primary food/actions, blue for information, green for completion, amber for caution, burgundy for errors/destructive actions. Color always accompanies a label or icon.

Backup before this change: `.backups/web-routes-20261130-221838/before.zip`; restoration instructions and the recovery-preserving script are beside it.
