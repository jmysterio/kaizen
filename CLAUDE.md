# Kaizen 2027 — instructions for Claude

Personal journal, habits, time, planning and reflection app. One user, iPhone first.
Prioritise usability, simplicity, data integrity, privacy and mobile performance over feature count.
Challenge unnecessary requirements. Build one thing at a time.

Why the app exists and the rules for every build decision: PHILOSOPHY.md (read it first).
Full plan and reasoning: ARCHITECTURE.md, DESIGN_SYSTEM.md, DECISIONS.md. Status: DEVELOPMENT.md.

## Commands
- `npm run dev` — dev server at http://localhost:5173/kaizen/
- `npm test` — Vitest (data layer, migrations, backup)
- `npm run e2e` — Playwright against the production build (iPhone 15 viewport)
- `uv run --project receiver pytest receiver` — laptop receiver tests. The live receiver is an installed copy:
  the owner reruns `receiver/install.ps1` after a receiver change is merged (receiver/GUIDE.md)
- `npm run build` — type-check + build; `npx oxlint src` — lint
- `npx impeccable detect http://localhost:5173/kaizen/#/<route>` — design lint on a running screen

## Platform
PWA only — no Capacitor/native (no Mac, no Apple developer account). Develop in Chrome on Windows.
The user installs on iPhone via Chrome "Add to Home Screen" (WebKit underneath — the real phone is the test).
Settings → Diagnostics replaces Safari Web Inspector. Deployed to GitHub Pages at /kaizen/ (hash routing).

## Data rules (critical)
- Local-first: IndexedDB + Dexie. No cloud DB, analytics or telemetry. Data leaves the phone only as a copy to the
  owner's own laptop over their private network (`src/data/laptopSync.ts` → `receiver/`). Always save locally first.
- The laptop keeps every copy as a new file, never overwriting or deleting; so does the portable drive.
  "Sent" is shown only when its SHA-256 matches.
  Photos, `meta` and the laptop address are never sent. The address is per device (localStorage), never in a backup.
- Only `src/data/**` touches Dexie. Screens import from `src/data/repos/*` (hooks + functions), never `db`.
- Feature repos build on `makeRepo()` in `src/data/repo.ts`: UUID ids, createdAt/updatedAt, soft delete via `deletedAt`.
- Every record may carry an optional `goalId`.
- Schema lives in `SCHEMAS` in `src/data/db.ts`. Never edit a published version: add a new version, an `UPGRADES`
  entry if shapes change, and `src/data/__fixtures__/vN.json`. `migrations.test.ts` must pass.
- Timers are stored timestamps recomputed on open (`startedAt`, `endedAt`, `pausedAt`, `pausedMs`, `isOpen`).
  At most one open TimeEntry, enforced inside a Dexie transaction.
- The owner's real goals, habits, tasks, hobbies and journal text are typed into the app, never put in code, docs,
  tests, fixtures, commits or PRs (this repo is public).
- Dates are local `YYYY-MM-DD` via `toDateKey()` in `src/data/dates.ts`, never `toISOString()`.
- Backup = JSON with `schemaVersion`; import is validated and transactional. Don't weaken `validateBackup`.

## V1 scope — the six
Today · Journal · Habits · Timer · Year Calendar · Weekly Review, plus a light goals layer
(annual goals + weekly priorities), Settings, and the Tomorrow's goals and Morning pages below. Habit helpers come
after v1. The owner ended the trial early on 2026-12-02 to build the remaining phases in order (DEVELOPMENT.md status).
**No explain-backs, quizzes or hands-on tasks in this repo** (owner's decision, 2026-12-02); its old quiz records stay.
Everything else is backlog: monthly/quarterly/annual reviews,
full goal cascade, Google Calendar, charts, push reminders, local speech-to-text, sync, voice inbox, LLM reviews.

- JOURNAL: multiple entries/day, free-form or 5 skippable prompts (accomplished, learned, do better, grateful,
  one small improvement tomorrow), timestamps, history, search, edit, delete, native-dictation-friendly input.
- HABITS: daily/weekly/custom; minimum + target (e.g. guitar 5/20 min); completions, streaks, consistency;
  stacking note. Reward consistency over perfection.
- TIMER: start/stop/pause/resume/switch, manual entries, daily/weekly totals, optional habit/goal link.
- GOALS (Phase 4a, built): annual goals (`src/data/repos/goals.ts`, Goals page under More) and up to three weekly
  priorities on the Goals page and Weekly Review (`tasks` rows, `kind: 'weekly-priority'`, ISO `week` from `isoWeek` in dates.ts). Timer entries
  and priorities may point at a goal; active goals' target dates show on the Year page.
- YEAR CALENDAR (Phase 3, built): purpose-built, no stock month widget. 12 months (two columns on desktop, scrolling on
  iPhone) on solid cards, Monday first; events from `src/data/repos/calendar.ts`; a day shows its events and log.
- WEEKLY REVIEW (Phase 4b, built): original prompts inspired by Covey's 7 Habits and Atomic Habits' four laws (never
  book passages) in `src/features/review/packet.ts`; week numbers from `weekStats` in `src/data/repos/review.ts`;
  answers saved per keystroke, keyed by question wording; exports a Markdown "review packet" without journal text.
- TOMORROW'S GOALS (Phase 2a, built): up to three goals entered on Today the evening before, shown first the next day,
  closed that evening. `tasks` rows with `kind: 'daily-goal'`; every page changes day at midnight; evening (planning) starts at 4 PM (`isEvening` in dates.ts).
- MORNING PAGES (Phase 2b, built): splash with one affirmation when the app opens, dismissed by a tap; Affirmations
  page (all of them); 7 Habits page (original summary of each habit, with "add a habit"). Static content in
  `src/features/morning/content.ts`, no new table. Playwright specs import `./fixtures`, which taps past the splash.
- HABIT HELPERS (Phase 6, after Goals): suggest calendar events from goals, tasks, habits and daily input; suggest ways
  to stop bad habits mentioned in daily input. The owner approves each one. Decided 2026-12-04 (DECISIONS.md): guided
  on-device prompts, `.ics` reminders; parked for now.
- BOOK NOTES: `../../Input Data/book-lessons.md` (local, not in this repo) has the 7 Habits (C1–C14), Atomic Habits
  (A1–A19) and the affirmations (M1–M10). Read only the lessons you need; never copy the book text files here.

## Design
Target look: DESIGN_SYSTEM.md (owner's v1.1 spec — source of truth) + `design-references/` (moodboard).
Follow the spec's §17 image-reference workflow; the written spec wins over images. Use role token classes
(`bg-canvas`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-line`, `bg-primary text-on-primary`, `bg-accent`,
`font-display`) — never raw hex. Green (`accent`) is rare. Everything must work in Morning, Daytime and Evening.
Use `Screen` / `Card` / `Section` and `primary` / `quiet`. Lucide icons strokeWidth 1.75. Touch targets ≥ 44px.
Critique UI with the impeccable, hallmark and ui-ux-pro-max skills. Reference repos in ../ are READ-ONLY.

## Workflow
**Every change goes through a pull request — never commit to `main` directly** (push to main = deploy).
Agent Hub's release branches: `release/YYYY-MM-DD`, cut from `main` when work needs one; only one open at a time.
Small fixes are commits on it. A feature gets `feature/<name>` off it and a pull request back into it (no release gate
here, so the owner merges those). One release pull request goes into `main` → `/ponytail-review` → owner checks on iPhone
via `npm run dev -- --host` (LAN link) → only the owner merges it, with a merge commit.
Bug already live and urgent: `hotfix/<name>` off `main`, pull request into `main`, owner merges.
Before merging into `main`: `npm test` + `npm run e2e` pass → `/ponytail-review` (evaluate, don't blindly apply) →
impeccable detect + DESIGN_REVIEW checklist on the iPhone for UI → no unresolved data-integrity or security issue.
Phase end: `/ponytail-audit`. Keep DEVELOPMENT.md status, DECISIONS.md and ARCHITECTURE.md current.

## Process
Follow Agent Hub, the shared process for all my repos. `AGENT-HUB.md` names the version this repo uses and links to it.
On the laptop, Agent Hub is at `~/Documents/Repositories/agent-hub`. Branches, features, releases and deploys: its `devops/template/DEVOPS.md`. Stories and agents: its `AGILE-PROCESS.md`.

**Before you start**, the rules that matter most:
- Read `DEVOPS.md` before the first branch. ([The flow](https://github.com/jmysterio/agent-hub/blob/main/devops/template/DEVOPS.md#the-flow))
- One release branch at a time. If that day's branch already merged, the next one the same day gets a letter. ([Branches](https://github.com/jmysterio/agent-hub/blob/main/devops/template/DEVOPS.md#branches))
- Feature branches branch off it and merge into it. ([Branches](https://github.com/jmysterio/agent-hub/blob/main/devops/template/DEVOPS.md#branches))
- A draft release pull request opens after the first merge. ([Release and versioning](https://github.com/jmysterio/agent-hub/blob/main/AGILE-PROCESS.md#7-release-and-versioning))
- Four or more stories are one epic, on one branch. ([Writing stories](https://github.com/jmysterio/agent-hub/blob/main/AGILE-PROCESS.md#4-writing-stories-okufre))
- A story is approved once it's on `main`. ([Writing stories](https://github.com/jmysterio/agent-hub/blob/main/AGILE-PROCESS.md#4-writing-stories-okufre))
- Only I merge into `main`, then `/deploy`. ([Releases and deploys](https://github.com/jmysterio/agent-hub/blob/main/devops/template/DEVOPS.md#releases-and-deploys))
- Never stop a server you didn't start. ([Phone check](https://github.com/jmysterio/agent-hub/blob/main/devops/claude-global/skills/phone-check/SKILL.md#3-look-at-the-port-before-you-start-anything))
- Only I open a `.env` file. ([Secrets](https://github.com/jmysterio/agent-hub/blob/main/guides/security.md#4-secrets))

The links show the newest rules. This repo follows the version in `AGENT-HUB.md`, so read a file at that version, here `DEVOPS.md`. It doesn't change the laptop folder. If it can't find the version, run `git -C ~/Documents/Repositories/agent-hub fetch --tags` first. The commands and the push guard on the PC are always the newest copy.
```
git -C ~/Documents/Repositories/agent-hub show "$(sed -n 's/^Agent Hub version: \[\([^]]*\)\].*/\1/p' AGENT-HUB.md):devops/template/DEVOPS.md"
```

Small tweaks for this repo only go in this repo's own files, like this CLAUDE.md. Shared changes go into Agent Hub, not here.
Never edit the version line in `AGENT-HUB.md` by hand: Agent Hub opens a pull request for each new version.
