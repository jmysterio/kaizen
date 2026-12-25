# Status: draft
# Epic: First run
# Visual: yes (a welcome step)
# Security: no (adds a normal habit record)
# Labels: needs-approval, visual-change
# Out of scope: suggesting habits from journal text; more than one habit in the welcome
# Sensitive (DEVOPS.md list): none
# Branch: feature/first-run off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/features/welcome/FirstHabit.tsx, src/features/welcome/Welcome.tsx, src/features/habits/HabitsScreen.tsx, e2e/welcome.spec.ts
# Merge after: delete-a-habit
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: Today is only useful once there is one habit on it.
# Okufre's calls (guesses, not the owner's words): a few ready-made ideas or your own words, each with a tiny minimum version. The ideas are general ones, not the owner's own habits.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Pick a first habit
  As someone new who tapped Start
  I want to add one small habit in a tap or two
  So that Today has something for me to do

  Scenario: Pick an idea
    Given I am on the first habit step
    When I tap one of the ideas and tap Add
    Then that habit is saved with a minimum version
    And I move on to the next step

  Scenario: Write my own
    Given I am on the first habit step
    When I type my own habit and tap Add
    Then my habit is saved as I typed it

  Scenario: Not now
    Given I am on the first habit step
    When I tap Skip
    Then no habit is added and I move on

# Test script
# 1. Pick an idea: automated test "Pick an idea"
# 2. Write my own: automated test "Write my own"
# 3. Not now: automated test "Not now"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
