# Status: draft
# Epic: Safe without a laptop
# Visual: yes (a card on Today)
# Security: no (a reminder about an existing button)
# Labels: needs-approval, visual-change
# Out of scope: phone notifications; backing up without a tap, which a web app can't do
# Sensitive (DEVOPS.md list): none
# Branch: feature/safe-without-laptop off the open release branch (the epic's one branch)
# Files: src/data/repos/safety.ts, src/components/SafetyStatus.tsx, src/features/today/TodayScreen.tsx, src/data/repos/safety.test.ts, e2e/safety.spec.ts
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: a backup you have to remember is a backup you don't have.
# Okufre's calls (guesses, not the owner's words): weekly, one of the two levels DECISIONS.md left open (weekly or after each session). "Not now" hides it until the next day.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: A weekly nudge to back up
  As the person without a laptop copy
  I want a gentle nudge when my last backup is over a week old
  So that I never lose more than about a week

  Scenario: A week has passed
    Given my last backup was eight days ago and I have written since
    When I open Today
    Then I see a card that offers Back up now

  Scenario: Not now
    Given the backup card is showing
    When I tap Not now
    Then it is gone for the rest of the day
    And it is back tomorrow if I still haven't backed up

  Scenario: Nothing new to save
    Given my last backup was eight days ago and I have changed nothing since
    When I open Today
    Then I see no backup card

# Test script
# 1. A week has passed: automated test "A week has passed"
# 2. Not now: automated test "Not now"
# 3. Nothing new to save: automated test "Nothing new to save"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
