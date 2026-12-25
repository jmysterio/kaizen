# Development

Status, install and develop notes. The README says what Kaizen is and why it exists.

**Live app:** https://jmysterio.github.io/kaizen/

## Status
- ✅ **Phase 0 — Foundation:** data layer (all v1 tables), backup/restore, app shell, design tokens,
  offline PWA, diagnostics, tests, GitHub Pages deploy.
- ✅ **Phase 1 — Daily core:** Journal, Habits, Timer (built in parallel) and the Today screen.
- ✅ **Laptop copies:** every change is sent to the owner's laptop over Tailscale (receiver/GUIDE.md).
- ✅ **Phase 2a — Tomorrow's goals:** set up to three goals the evening before; see and close them on Today.
- ✅ **Phase 2b — Morning pages:** affirmation splash on opening, Affirmations page, 7 Habits page.
- ✅ **Phase 3 — Year Calendar:** events (trips, milestones, deadlines) on a scrollable year, coming up, and each day's log.
- ✅ **Phase 4a — Goals:** annual goals, up to three weekly priorities (on the Goals page), time toward a goal, goal dates on the Year page.
- ✅ **Phase 4b — Weekly Review:** the week in numbers, look-back questions saved as you type, next week's priorities,
  and a Markdown review packet to copy or save.
- ✅ **Phase 5 — Hardening:** full audit, a crash or failed save now says so, the journal forms editor keeps the
  cursor, and a backup is tested restoring into a fresh install.
- The trial ended early (2026-12-02). Next:
  - ✅ **Visual refresh** (2026-12-04): watercolor backgrounds, a painted splash, a simpler Today, and a new README.
  - Later: **Phase 6 — Habit helpers** (decided, parked): guided prompts for habits to build or stop, and reminders
    as calendar files.
  - Backlog (2026-12-25): six epics to tighten the app before any public release, parked until the owner starts them
    (docs/requirements/stories.md).

Philosophy: PHILOSOPHY.md · Plan: ARCHITECTURE.md · DESIGN_SYSTEM.md · DECISIONS.md · instructions for Claude: CLAUDE.md

## Install on iPhone
1. Open **Chrome** on the iPhone and go to the live app link above.
2. Tap the **Share** button (top right, box with an arrow) → **Add to Home Screen** → **Add**.
3. Always open Kaizen from the Home Screen icon — the installed app keeps its own storage.
4. Settings → **Back up now** saves a file (choose **Save to Files**). Do this regularly.

## Develop
```
npm install
npm run dev        # http://localhost:5173/kaizen/
npm test           # Vitest
npm run e2e        # Playwright (first time: npx playwright install chromium)
npm run build
```
Pushing to `main` deploys to GitHub Pages.
