# Status: draft
# Epic: First run
# Visual: yes (a welcome step)
# Security: no (adds a normal journal record)
# Labels: needs-approval, visual-change
# Out of scope: all five questions in the welcome; dictation help
# Sensitive (DEVOPS.md list): none
# Branch: feature/first-run off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/features/welcome/FirstEntry.tsx, src/features/welcome/Welcome.tsx, src/data/repos/journal.ts, e2e/welcome.spec.ts
# Merge after: none
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: writing one line is the moment Kaizen starts to be yours.
# Okufre's calls (guesses, not the owner's words): one question and one box, saved as an ordinary journal entry, then straight to Today.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Write a first line
  As someone new
  I want to answer one easy question
  So that I have started my journal before I close the app

  Scenario: One line is saved
    Given I am on the first entry step
    When I type a line and tap Save
    Then I land on Today
    And the entry is in my journal under today's date

  Scenario: The app closes half way
    Given I typed half a line on this step
    When the app is closed and opened again
    Then I am back on this step with my words still there

  Scenario: Leave it blank
    Given I am on the first entry step
    When I tap Skip
    Then I land on Today and no empty entry is saved

# Test script
# 1. One line is saved: automated test "One line is saved"
# 2. The app closes half way: automated test "The app closes half way"
# 3. Leave it blank: automated test "Leave it blank"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
