# Status: draft
# Epic: First run
# Visual: yes (a welcome step)
# Security: yes (opens a file and restores data)
# Labels: needs-approval, visual-change
# Out of scope: restoring straight from a laptop; changing what a backup holds
# Sensitive (DEVOPS.md list): none: uses the existing checked restore
# Branch: feature/first-run off the open release branch (the epic's one branch)
# Files: src/features/welcome/Restore.tsx, src/features/welcome/Welcome.tsx, src/features/settings/SettingsScreen.tsx, e2e/welcome.spec.ts
# Merge after: laptop-is-optional
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: on a new phone, or if the phone clears its storage, an empty app looks like everything is lost.
# Okufre's calls (guesses, not the owner's words): the same file check as Settings, shared rather than copied. It is offered as Replace only, since a new app has nothing to merge.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Bring my data on first open
  As the person with a new phone or a wiped app
  I want to restore my backup from the very first screen
  So that I get my journal back without hunting for Settings

  Scenario: Restore from the welcome
    Given I am on the welcome screen with a Kaizen backup file
    When I tap I have a backup, choose the file and confirm
    Then I land on Today with my habits, and my entries are in Journal

  Scenario: The wrong file
    Given I am on the welcome screen
    When I choose a file that isn't a Kaizen backup
    Then I see "Not a Kaizen backup file."
    And I can choose another file

# Test script
# 1. Restore from the welcome: automated test "Restore from the welcome"
# 2. The wrong file: automated test "The wrong file"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
