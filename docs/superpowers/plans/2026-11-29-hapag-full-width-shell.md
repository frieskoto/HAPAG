# Full-Width App Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the HAPAG app shell use the full browser width while preserving its responsive navigation.

**Architecture:** Remove the app-level width cap and centering utility from the root application shell in `src/App.tsx`. Keep the existing 16rem desktop sidebar, page layouts, breakpoints, and mobile bottom navigation.

**Tech Stack:** React 19, TypeScript 7, Tailwind CSS 4, Vite 8, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-29-hapag-responsive-shell-design.md`

## Global Constraints

- The app shell spans the viewport without an app-level maximum width or centering margin.
- Keep the 16rem sidebar and current responsive breakpoints.
- Keep page-specific layouts and mobile bottom navigation unchanged.

## Review Focus

- Narrow mobile (375px): no horizontal overflow; bottom navigation remains available.
- At the desktop breakpoint (768px): sidebar appears and content remains usable.
- Laptop width (1280px): shell fills the viewport rather than staying capped.
- Wide desktop (1920px): shell remains full-width rather than centered in a narrow column.
- Long dashboard content: vertical scrolling still works without clipping.

---

### Task 1: Expand the app shell to the viewport

**Files:**
- Modify: `src/App.tsx` — root authenticated-app wrapper near the main layout.

**Interfaces:**
- Consumes: Existing responsive utility classes and navigation components.
- Produces: An app root that spans the available viewport width while retaining the existing responsive behavior.

- [ ] **Step 1: Reproduce the current width cap**

At a 1920px browser viewport, measure the authenticated app root and confirm it is capped at 1152px.

- [ ] **Step 2: Remove the cap and centering**

Replace `max-w-6xl mx-auto` on the root authenticated-app wrapper with `w-full`; leave its height, background, flex, border, sidebar, and navigation classes unchanged.

- [ ] **Step 3: Verify responsive widths**

At 375px, 768px, 1280px, and 1920px, confirm the shell uses the available width without horizontal overflow, the sidebar switches at the existing breakpoint, and the mobile bottom navigation remains visible below it.

- [ ] **Step 4: Run project checks**

Run `npm test` and `npm run build`; both must complete successfully.
