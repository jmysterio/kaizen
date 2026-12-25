# Status: draft
# Epic: First run
# Visual: yes (a new screen)
# Security: no (static words)
# Labels: needs-approval, visual-change
# Out of scope: asking for a name, an email or an account; a tour of every page
# Sensitive (DEVOPS.md list): none
# Branch: feature/first-run off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/features/welcome/Welcome.tsx, src/app/Shell.tsx, src/features/morning/Splash.tsx, src/data/repos/settings.ts, e2e/fixtures.ts, e2e/welcome.spec.ts
# Merge after: plan-tab
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: a new person gets a quote and then a nearly empty page, with nothing saying what Kaizen is.
# Okufre's calls (guesses, not the owner's words): one screen with one sentence on what Kaizen does, one on where the data lives, and three ways on: Start, I have a backup, Skip. The splash waits until the second opening.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: A short welcome
  As someone opening Kaizen for the first time
  I want to learn in one screen what it is and where my words are kept
  So that I trust it enough to write something

  Scenario: First opening
    Given Kaizen has never been opened on this device
    When I open it
    Then I see the welcome screen and not the affirmation splash
    And it says my data stays on this device unless I send a copy

  Scenario: Skip
    Given I am on the welcome screen
    When I tap Skip
    Then I am on Today
    And the welcome does not come back the next time I open the app

  Scenario: People already using Kaizen
    Given this device already has Kaizen records
    When I open the app after the update
    Then I go straight in as usual, with no welcome

# Test script
# 1. First opening: automated test "First opening"
# 2. Skip: automated test "Skip"
# 3. People already using Kaizen: automated test "People already using Kaizen"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
