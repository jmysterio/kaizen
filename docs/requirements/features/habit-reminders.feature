# Status: draft
# Epic: A real iPhone app
# Visual: yes (the habit form)
# Security: no (reminders are made on the phone and nothing is sent)
# Labels: needs-approval, visual-change, sensitive-change
# Out of scope: reminders suggested from goals or journal text (Phase 6); reminders on the web app; badges and streak warnings
# Sensitive (DEVOPS.md list): yes, database change: a habit gets an optional reminder time, so a new schema version with its fixture. Waits for the owner's okay
# Branch: feature/iphone-app off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/data/types.ts, src/data/db.ts, src/data/repos/reminders.ts, src/features/habits/HabitsScreen.tsx, src/data/__fixtures__/, src/data/migrations.test.ts, ios/
# Merge after: first-habit
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: a reminder is the clearest thing a real app can do that a web page can't do well.
# Okufre's calls (guesses, not the owner's words): one time per habit, on the days it is due. Permission is asked only when the first reminder is set. The words on the lock screen name the habit only if the person allows it.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: A reminder for a habit
  As the person building a habit
  I want the phone to remind me at a time I choose
  So that I don't have to remember to remember

  Scenario: Set a reminder
    Given a daily habit
    When I set a reminder time and allow notifications
    Then the phone shows a reminder at that time

  Scenario: Already done
    Given I ticked the habit before its reminder time
    When that time comes
    Then no reminder shows

  Scenario: Permission refused
    Given I said no to notifications
    When I set a reminder time
    Then I am told reminders are off and how to turn them on
    And the habit still saves

  Scenario: Private by default
    Given I didn't allow habit names on the lock screen
    When a reminder shows
    Then it doesn't name the habit

# Test script
# 1. Set a reminder: manual on the iPhone: set a reminder a few minutes ahead, lock the phone -> expect the reminder at that time
# 2. Already done: automated test "Already done" on what gets scheduled, and the same steps by hand on the iPhone
# 3. Permission refused: automated test "Permission refused"
# 4. Private by default: manual on the iPhone: let a reminder show on the lock screen -> expect no habit name
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
