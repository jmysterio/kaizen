# Decisions

Short log of significant choices and why. Newest first.

## 2026-12-25 — Laptop copies get their own folder
- **Copies move from `Documents\Input Data\kaizen` to `Documents\kaizen-backups`** (owner). `Input Data` is opened to AI
  tools for other work, and giving a tool a folder gives it everything inside.
- **Claude may read the copies when the owner asks** (owner), later, to look for patterns in habits and journal entries.
  So no `Read` deny rule on the folder; for now, written rules ask AI tools to leave personal information alone.
- Copies still hold entries deleted in the app, so anything that reads them should skip rows with `deletedAt`.
- Old files are copied over with the switch, so the `_FEWER` check still has a healthy copy to compare with.

## 2026-12-24 — Kaizen follows Agent Hub
- **Shared process from Agent Hub** (owner): `AGENT-HUB.md` names the version in use.
- **Release branches instead of one pull request to `main` per change** (owner): fixes collect on one
  `release/YYYY-MM-DD` branch, so there is one iPhone check and one deploy per batch. Kaizen's own checks before
  `main` stay.

## 2026-12-04 — Watercolor backgrounds that change daily
- **Ink-watercolor art replaces the three Unsplash photos** (owner). Ten original pictures, three to four per
  theme, keep the Japanese-calm mood without stock photography; spec §6's photo rules (calm, open space at the top,
  no torii, red suns or kanji) still apply to them.
- **The bundled picture changes daily** within the current theme (spec §18 open question). The same picture holds
  all day, so nothing shifts while the app is in use. The owner's own photo per theme still overrides it.
- **The affirmation splash is today's watercolor with the words painted into it** (owner): no panel; the words ink
  in one by one over a patch of mist in the picture's open sky while the picture drifts slowly. It stays one second longer, since
  reading starts once the first word has inked in. It no longer says
  "Inspired by Marcus Aurelius"; the credit stays on the Affirmations page. It always uses a bundled watercolor.
- **Today is only what the day needs** (owner): the journal button at the top, then the day's goals (or, in the
  evening, tomorrow's plan), then habits. The greeting card, today's question, the timer card and this week's
  priorities are gone from Today; weekly priorities moved to the Goals page (and stay on Weekly Review), the timer
  is its own tab.
- **More of the picture shows through** (owner): glass is 40% opaque with a 12px blur (was 60% and 24px), and the
  tint over the background is 20% (was 45%). Typing areas stay solid.
- Cost: ~0.8 MB more in the offline cache (10 pictures instead of 3).

## 2026-12-04 — One clock for every page; Phase 6 decided and parked
- **The day changes at midnight on every page** (owner). Tomorrow's goals and weekly priorities used to wait until
  4 AM; now something done at 00:30 belongs to the new day, as habits and the journal already did. Goals left open
  from yesterday still show as an unanswered day to close.
- **Three parts of the day, used everywhere:** morning before 11 AM, daytime 11 AM to 4 PM, evening from 4 PM. The
  Automatic theme, the suggested journal form and evening planning all follow it (evening was 5 PM before).
- **Phase 6 decisions:** daily input is read by (a) guided on-device prompts, with (b) the review packet for deeper
  ideas. (c), an AI service called by the app, is out: journal text would leave the device and a static app can't
  hide a key. A local model on the owner's laptop (over the existing Tailscale link) is a possible later option.
  Reminders will be (a) `.ics` files, after an iPhone test that the file opens from the installed app with its alert.
  Google Calendar is wanted later, not now.
- **Phase 6 is parked.** No new features for now; next is a visual refresh of the app and the README.

## 2026-12-03 — Phase 5: Hardening
- **Audit** (`/ponytail-audit`, whole repo and receiver): two bugs, three gaps, one unused function. Fixed:
  - A crash on one page blanked the whole app, Settings included. Pages now have an error boundary with a link to
    Settings and Reload; the error goes to Diagnostics.
  - A failed action nobody handled (an unhandled promise rejection, such as a refused save) did nothing visible. It
    now shows a notice above the tab bar. Ordinary window errors are only logged, as before.
  - The journal forms editor showed the stored copy while you typed, so the cursor jumped to the end and fast
    typing lost letters. It now shows your own edits while you're in it.
  - A backup made by the app is now tested restoring into a fresh install (a new browser profile), journal, habits,
    goals and review answers included. `getForms` was unused and is gone.
- **Left for the owner:** habits and journal entries change day at midnight, while tomorrow's goals and weekly
  priorities change at 4 AM. A habit ticked at 00:30 counts for the new day. Changing it changes what streaks show.
- **Still to do on the iPhone:** reinstall and restore (Soak test results below).

## 2026-12-03 — Phase 4b: Weekly Review built
- **Which week:** on Monday and Tuesday the review opens on last week, otherwise on this week (both by goal day, so
  Monday 2 AM is still Sunday). Arrows step back through older weeks; there is no next week to review.
- **How it went:** journal entries and days, daily goals done and missed, priorities done, each habit's done against
  due so far (today counts once done, as in consistency), time per activity and per goal. Time counts by start time in
  the calendar week, like the Timer's weekly totals. More than five activities fold into "Everything else".
- **Looking back:** seven original questions after book-lessons A19, C1, A12/A17, C6, C13/C8, C9 and A11, never book
  passages. Every keystroke is saved in `reviews` (`period: 'week'`, `periodKey` = ISO week). Answers are keyed by
  the question's wording, so a later rewording never relabels old answers; old wording that has an answer still shows.
- **Planning:** the review shows the week's priorities (tick them) and the following week's (set them), with the same
  card as Today. On Monday that following week is "This week", so the plan is already on Today.
- **Review packet:** the numbers, answered questions and both weeks' priorities as Markdown. Copy puts it on the
  clipboard; Save as file uses the share sheet on iPhone and downloads elsewhere. Journal text is never included.
- **Not included:** monthly or yearly reviews, charts, reminders to review, editing goal progress from the review.

## 2026-12-02 — Phase 4a: Goals built
- **Annual goals** on a Goals page (under More): a title, "what does done look like", an optional role or area, an
  optional target date, progress 0–100 and a status (active, done, dropped). One year at a time with the same year
  switch as the Year page; done and dropped goals fold away. Delete asks first and suggests Dropped to keep history.
- **Weekly priorities:** up to three a week on Today ("This week"), each optionally toward a goal. Stored in `tasks`
  (`kind: 'weekly-priority'`, `week` = ISO week, `slot` 0–2) and saved with the same box-per-slot code as tomorrow's
  goals. The week follows the goal day, so Monday 00:30 still belongs to the week that's ending. No carry-over: a new week starts
  empty, and the Weekly Review (Phase 4b) is where next week gets planned.
- **Time toward a goal:** the Timer and its entry form take an optional goal (`TimeEntry.goalId`); the running timer
  says which. Totals per goal come with the Weekly Review.
- **Year page:** active goals' target dates show in Coming up, on the grid (same bar as events, named for screen
  readers) and on the day. Done and dropped goals leave the calendar.
- No schema change: `goals`, `tasks.week` and `goalId` were in schema v1 from the start.
- **Not included:** sub-goals, milestones, automatic progress from time or ticks, moving a goal to another year.

## 2026-12-02 — Phase 3: Year Calendar built
- **What's on it:** events the owner adds (personal, trip, milestone, deadline; one day or a range, with a note), a
  "Coming up" list of the next five (a trip under way counts), and a mark on each day with a journal entry. Tapping a
  day shows its events plus counts of journal entries, habits done and goals done. Annual goals join in Phase 4.
- **Layout:** the 12 months scroll on iPhone and sit two across on desktop, on solid cards (no photo behind the grid,
  per the design file). Weeks start on Monday, like the Timer's weekly totals. Markers differ by shape, not only colour.
- **Not included:** repeating events, reminders, Google Calendar, jumping to the current month on open.

## 2026-12-02 — Phase 2b: Morning pages built
- **Splash:** on launch and on returning after 30+ minutes away; a tap skips it; never the same affirmation twice in a
  row; fades in, and reduced motion turns the fade off. Never shown over Settings, where restores happen (the app has
  no full-screen error view to protect).
- **Changed from the plan:** "about 3 seconds" became "long enough to read": 0.3 s a word, at least 3 s (the longest
  affirmation stays about 8 s). Three seconds isn't enough to read 27 words.
- Affirmations are labelled "Inspired by Marcus Aurelius", because they're modern paraphrases. 7 Habits summaries are
  written fresh; each has a suggested habit that opens the normal habit form, prefilled.
- Both pages live under More. Playwright tests use a fixture that taps past the splash.

## 2026-12-02 — Trial ended early; Phase 2a built
- The owner ended the 2-week live-in early to build the remaining phases in order, and dropped explain-backs and
  quizzes for this repo (learning moves to another project).
- **Tomorrow's goals built** as planned below, with two choices made while building: each goal keeps the box it was
  typed in (`slot`), so clearing one box never moves a tick to another goal; and only the latest unclosed earlier day
  is shown, so a long gap shows one card, not a pile. Older unclosed days stay open (never "missed").
- The owner removes the two temporary Evening reflection questions in Settings (they're the owner's data, not code).

## 2026-12-01 — Copies of the data go to the owner's laptop (Steps 1–4 of 4)
Why: the iPhone reports "Storage persisted: No" (2026-11-30), so the phone can't be the only copy, and manual backups
defeat the point. The owner made this the one exception to "no features during the trial".
- **Chosen:** save on the phone first, then send the whole export over Tailscale (a private network between the owner's
  devices) to a small FastAPI receiver on the laptop, which keeps dated files. One way only. Dated files are the
  permanent copy; SQLite can be built from them later for a dashboard.
- **Rejected:** email (needs a third party with plain text), an encrypted GitHub vault (key, token and unlocking job).
- **Limits:** the app must be open, and Tailscale and the laptop on, for a copy to arrive. Photos and drafts aren't sent.
- **Steps:** 1 prove the connection (sends no data) · 2 send the data · 3 rehearse a restore · 4 run by itself.
  Stop after each for the owner. If Step 1 fails on the iPhone, rethink.
- **Step 1 passed (2026-12-01):** the installed iPhone app reached the laptop on Wi-Fi and cellular.
- **Step 2:** the phone sends the whole text export; the laptop validates it and keeps a new dated file. A copy with
  fewer records than the last healthy one is kept, marked `_FEWER`, and the phone warns. shortcut: every change makes a
  file; thin out old ones if the folder grows past about 1 GB.
- **Address per device:** it moved from settings to localStorage, so restoring a backup on another device can't start
  sending from there. It must be typed once more after this update.
- **Step 2 passed (2026-12-01):** the installed iPhone app sent copies over cellular too, and older files stayed untouched.
- **Step 3 (2026-12-01):** the newest laptop file, restored into an empty Kaizen, brought the entries back, and the
  record counts the owner compared matched the phone.
- **Step 4:** Task Scheduler keeps the receiver running and, separately, a check that leaves a Desktop warning after
  3 quiet days and adds files to a portable drive. It runs from `%LOCALAPPDATA%\KaizenReceiver`, not the repo, so
  switching branches can't break backups. shortcut: both use one Python install, so if that breaks, only the phone's
  "Can't reach your laptop" says so. Guide: receiver/GUIDE.md.

## 2026-11-29 — Phase 2a: Tomorrow's goals (plan)
Decided (owner):
- **Up to three goals for tomorrow**, entered on the **Today screen in the evening**. No time, place or phone fields.
- **Comes before Morning pages** (now Phase 2b), and **nothing is built until the owner ends the trial**. Until then,
  two temporary Evening reflection questions do the job. Remove them when this ships.

Build plan (reviewed by llm-council as a one-block version; three goals is the owner's later choice):
- **Data:** the empty `tasks` table, already in the schema and backups, so no schema version change. Each goal has
  `kind: 'daily-goal'` (new), `title`, `date` = the day it's for, `done`, and new optional `closedAt` and `note`.
  Four states stay separate: not planned (no records), unanswered, done, missed (closed and not done). Silence never
  becomes "missed".
- **Code:** `src/data/repos/dailyGoals.ts` on `makeRepo`; `planDate(now)` beside `toDateKey` in `src/data/dates.ts`.
  At most three goals per date, enforced in a transaction.
- **Evening, 5 PM to 4 AM:** a "Plan for Tuesday, Dec 1" card with three one-line boxes, at least one required. The
  real date is always shown. Between midnight and 4 AM it plans the day that just started.
- **Next day:** the goals are the first card, with a tap to mark each done. Editable until closed, so a changed day
  isn't a failure.
- **Closing** comes above planning in the evening. "Close the day" marks the rest as not done, with an optional "What got in the way?" for each. An
  unanswered day stays answerable.
- **Details:** typing survives a killed app (same approach as the journal draft). Saving visibly confirms. Today reads
  the clock once when it opens, so it must refresh when the app returns to the front. Saving an Evening reflection
  shows a "Plan tomorrow" link.
- **Not included:** reminders, streaks, scores, more than three goals, automatic carry-over, a Timer link.
- **Verify:** unit tests with a fake clock (16:59, 17:00, 23:59, 00:30, 04:00), the three-goal limit, all four states,
  backup and restore; Playwright for plan, half-typed draft, next day, close and unanswered day; all three themes at
  393 px; then the iPhone.

## 2026-11-29 — Vision: morning pages and habit helpers
Decided (owner):
- **Affirmation splash** each time the app opens, showing one of the 10 Marcus Aurelius affirmations.
- **Affirmations page** for the morning ritual, and a **7 Habits page** to read for habit ideas.
- **Later:** calendar events that remind me of habits I'm building, based on my daily input, goals, tasks and habits;
  and ideas from Atomic Habits for stopping bad habits I mention.

Assumed (change if wrong):
- Morning pages come after Tomorrow's goals (Phase 2a) because they are small; helpers wait for Goals (Phase 4).
- Splash: on launch, and on returning after 30+ minutes away. About 3 seconds, a tap skips it, no repeat of the last
  affirmation, respects reduced motion, never covers a restore or an error.
- Nothing is added to a calendar or sent anywhere without approval.

Decided 2026-12-04 (see that entry): 1(a) with 1(b), and 2(a). Originally open:
1. **What reads the daily input?** (a) Guided on-device prompts where I name or tag the habit: private, no AI.
   (b) A packet I export, paste into Claude and bring ideas back from: already the Weekly Review pattern.
   (c) An AI service called by the app: automatic, but journal text leaves the device and a static app can't hide an
   API key. *Recommended: (a) first, (b) when I want deeper ideas.* (c) would overturn the local-first rule.
2. **Where do reminders live?** (a) A calendar file (`.ics`) I add to the iPhone calendar: no login or backend.
   (b) Google Calendar: needs the OAuth spike and an account connection. (c) Kaizen's own Year Calendar: no phone
   alerts. *Recommended: (a), after testing on the iPhone that the file opens from the installed app with its alert.*
   Known cost: changing or removing a habit doesn't update events already added.

## 2026-11-23 — Design v1.1 and PR workflow
- **Owner's Design System v1.1 adopted** (DESIGN_SYSTEM.md + moodboard) and implemented now rather than after the
  live-in, so the look keeps the app in daily use and later features are built in the final style.
- **Three time-of-day themes replace light/dark**; Automatic by local time with manual override.
- **Charcoal is the identity, green is rare**: v0 bamboo-green primary replaced.
- **Photography**: free-license defaults, owner can set their own per theme (stored on-device, in backups).
- **All changes via pull request**, reviewed on the iPhone before merge.
- **Immersive background**: the time-of-day photo fills every page behind ~60% frosted-glass panels (owner's call,
  overriding spec §6.3/§9.4). Text is always on glass; typing areas stay solid for legibility.

## 2026-11-23 — Foundation (Phase 0)
- **PWA only, no native shell.** Capacitor/iOS needs a Mac + Xcode and a $99/yr Apple developer account; the user
  wants neither. The soak test therefore decides how aggressive backup reminders are, not PWA vs native.
- **Chrome, not Safari.** iOS 16.4+ lets Chrome add web apps to the Home Screen. All iOS browsers use WebKit, so
  storage behaviour is the same; always use the installed app (separate storage from a browser tab).
- **Diagnostics panel instead of Safari Web Inspector** (which needs macOS).
- **GitHub Pages hosting** (public repo; only code is published — personal data never leaves the device).
  Hash routing so deep links and offline reloads work without server rewrites.
- **Scope: six features** (Today, Journal, Habits, Timer, Year Calendar, Weekly Review) per the LLM Council
  verdict; everything else is backlog until daily use asks for it.
- **All v1 tables defined up front** so Journal, Habits and Timer can be built by parallel agents without
  touching shared files.
- **Soft deletes + updatedAt on every record** — recovery now, sync later.
- **System font stack** — native on iPhone, zero download.
- **Process:** no PR-review committee. Gate = tests + `/ponytail-review` (lint) + impeccable detect + the
  user's DESIGN_REVIEW on the iPhone. Docs cut to README, DECISIONS, ARCHITECTURE, DESIGN_SYSTEM.

## Soak test results
| Check | Date | Result |
|---|---|---|
| Install from Chrome → Home Screen, opens offline | 2026-11-23 | ✅ iPhone + PC (Chrome app) |
| Backup → export → restore | 2026-11-23 | ✅ iPhone + PC (reinstall not yet tested) |
| Day 1: data present after force-quit + reboot | | |
| Day 3: present after 2 days unopened | | |
| Day 7: present after a week | | |
| Settings → Diagnostics "Storage persisted" | 2026-11-23 | ❌ No on both (checked before installing as apps — recheck) |
| Settings → Diagnostics "Storage persisted" | 2026-11-30 | ❌ No on the iPhone (not confirmed whether from the Home Screen icon) |

**Backup reminder level** (decide after day 7): weekly / after each session.
