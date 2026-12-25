# Status: draft
# Epic: Tighten the look
# Visual: yes (page headers and card styles change)
# Security: no (looks only)
# Labels: needs-approval, visual-change
# Out of scope: new features on any page; moving pages between tabs
# Sensitive (DEVOPS.md list): none
# Branch: feature/tighten-the-look off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/components/Screen.tsx, src/features/today/TodayScreen.tsx, src/features/goals/GoalsScreen.tsx, src/features/review/ReviewScreen.tsx, src/features/timer/TimerScreen.tsx, src/features/habits/HabitsScreen.tsx, e2e/look.spec.ts
# Merge after: none
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: every block is the same glass box, title included, so nothing on a page stands out.
# Okufre's calls (guesses, not the owner's words): the page title loses its own box. The main thing per page is Today: the journal button; Journal: the first question; Habits: today's list; Timer: Start; Goals: this year's goals; Weekly Review: how it went.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: One main thing on each page
  As the person opening a page for a few seconds
  I want one thing on it to stand out clearly
  So that I know what to do first without reading everything

  Scenario: The title is not a card
    Given any page with a title
    When I open it
    Then the title has no box around it
    And it still has a contrast of at least 4.5 to 1 against the picture

  Scenario: One filled button at a time
    Given I open Today, Journal, Habits, Timer, Goals or Weekly Review
    When the page finishes loading
    Then at most one button on the screen has the dark filled style

  Scenario: Today keeps its order
    Given I have goals and habits for today
    When I open Today
    Then I see the journal button, then goals, then habits, and nothing new

# Test script
# 1. The title is not a card: automated test "The title is not a card"
# 2. One filled button at a time: automated test "One filled button at a time"
# 3. Today keeps its order: automated test "Today keeps its order"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
