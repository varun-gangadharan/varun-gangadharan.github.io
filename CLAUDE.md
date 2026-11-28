# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal portfolio website for Varun Gangadharan, hosted on GitHub Pages at varungangadharan.com. Single-page React app with an editorial/archive visual style.

## Commands

- `npm run dev` — start Vite dev server
- `npm run build` — production build to `dist/`
- `npm run preview` — preview production build locally
- Requires Node 20 (see `.nvmrc`)

## Architecture

- **Stack**: React 18, TypeScript, Vite, CSS Modules
- **Single-page layout** with anchor navigation across five sections: Index, Archive, Research, Resume, Contact
- **Data layer**: `src/data/` contains `projects.ts`, `research.ts`, `profile.ts` — all content is centralized here for easy updates
- **Components**: `src/components/` — each section is a standalone component with co-located `.module.css`
- **Styles**: `src/styles/global.css` imports `variables.css` which defines the light/dark color system via CSS custom properties
- **Theme toggle**: persists in localStorage, respects `prefers-color-scheme` on first visit
- **Static assets**: `public/` holds PDFs, images, and `CNAME` — these are copied as-is to `dist/`

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) builds and deploys `dist/` to GitHub Pages on push to `main`.

## Key Conventions

- Light/dark themes controlled via `[data-theme]` attribute on `<html>` — colors defined as CSS custom properties in `variables.css`
- Typography: Cormorant Garamond (display) + Inter (sans) loaded from Google Fonts in `index.html`
- Section labels use `XX / Name` format (e.g., "02 / Archive")
- Project/research data uses expandable row pattern — tap/click to reveal details inline
- Scroll reveal animations via `src/hooks/useScrollReveal.ts` using IntersectionObserver, with `prefers-reduced-motion` fallback
- Motion tokens (`--ease-out`, `--dur-*`) live in `variables.css`; every effect must no-op under `prefers-reduced-motion`
- Hero intro: `UndoName` (default — types the name with a typo, ⌘Z rewind, retype; `?intro=compile` swaps to the alternative) hands off to `CompileName` (glyph→serif reveal + variable-weight wave); `compare.html` (dev only) plays both side by side
- `ScrambleText`/`useScramble` (decode effect for labels, nav, copy button), `RichText` (counts up `N+` metrics in copy), `LinkArrow` (sliding hover arrow; links using it carry `data-arrow` to skip the global ↗)
- Theme switch uses a View Transitions circular wipe from the toggle (`App.tsx`), falling back to an instant swap
- Light-mode pink text uses `--accent-text` (AA contrast); `--accent` is for lines and fills
- Running pane: `#/running` opens a full-screen overlay (`src/components/running/`) via `useRunningRoute`; any `<a href="#/running">` triggers it with the shared `circularWipe`. Content lives in `src/data/running.ts` — PRs, filter counts and charts derive from `races`, so a new race (incl. Mile/5K/10K) is one entry. Inside the pane the accent swaps to orange. Race photos are flat files `public/images/run-*.jpg` (the publish script doesn't copy subfolders)
- Running totals, weekly mileage and Mile/5K/10K training bests live in `src/data/running.generated.json`, rewritten by `scripts/sync-running.sh` → `scripts/sync_running_garmin.py` (python-garminconnect, reusing the Garmin MCP connector's token store `~/.garminconnect`). A local launchd job (`scripts/install-running-sync.sh`) runs it Mondays 8:00 and pushes only that file to main, only when local main matches origin. Don't hand-edit the JSON
