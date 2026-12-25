# Status: draft
# Epic: Safe without a laptop
# Visual: yes (one line on Today and the Backup card)
# Security: no (shows dates the app already stores)
# Labels: needs-approval, visual-change
# Out of scope: making the backup itself; phone notifications
# Sensitive (DEVOPS.md list): none
# Branch: feature/safe-without-laptop off the open release branch (the epic's one branch)
# Files: src/data/diagnostics.ts, src/data/repos/safety.ts, src/components/SafetyStatus.tsx, src/features/today/TodayScreen.tsx, src/features/settings/SettingsScreen.tsx, e2e/safety.spec.ts
# Merge after: erase-everything
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: without a laptop, nothing on Today says the only copy of your journal is on the phone.
# Okufre's calls (guesses, not the owner's words): it replaces the laptop status line at the bottom of Today with one line that covers both kinds of copy, and stays quiet when all is well.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: See if my data is safe
  As the person trusting Kaizen with my journal
  I want one plain line that says when my last copy was made
  So that I know before it matters, not after

  Scenario: Never backed up
    Given I have entries, no laptop and no backup
    When I open Today
    Then I see "Only on this phone" with a button to back up

  Scenario: Backed up since the last change
    Given I made a backup and changed nothing since
    When I open Settings
    Then the Backup card says my data is backed up, with the date and time

  Scenario: The laptop counts as a copy
    Given my laptop has the newest copy
    When I open Today
    Then I am not asked to back up

  Scenario: Nothing to lose yet
    Given I have no records
    When I open Today
    Then I see no backup line

# Test script
# 1. Never backed up: automated test "Never backed up"
# 2. Backed up since the last change: automated test "Backed up since the last change"
# 3. The laptop counts as a copy: automated test "The laptop counts as a copy"
# 4. Nothing to lose yet: automated test "Nothing to lose yet"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
