# HAPAG Responsive Shell Design

## Intent

Use the full browser width instead of keeping the app centered in a narrow column, while retaining the fixed sidebar and mobile navigation.

## Approaches

- **Full-width shell (chosen):** remove the app-level maximum width so the main area fills all remaining viewport width. Page content continues to use its existing responsive layouts.
- **Wider centered shell:** raise the shell cap from 1152px to 1536px. This uses more desktop space but leaves outer margins on very wide displays.
- **Dashboards only:** expand maps and dashboard content while leaving other screens unchanged. This leaves the overall app shell narrow.

## Design

Remove the desktop app shell's maximum-width and centering constraints, and let it span the viewport. Keep the 16rem sidebar, existing responsive breakpoints, page-specific layouts, and mobile bottom navigation unchanged. Main content and dashboard grids can then use the available width naturally.

## Success Criteria

At laptop and wide-display widths, the shell fills the viewport without horizontal overflow or unused side gutters. Desktop sidebar and mobile navigation continue to switch at the existing breakpoint.
