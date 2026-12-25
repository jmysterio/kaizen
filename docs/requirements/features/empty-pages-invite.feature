# Status: draft
# Epic: Tighten the look
# Visual: yes (the empty state of six pages)
# Security: no (words and buttons only)
# Labels: needs-approval, visual-change
# Out of scope: sample data; the welcome steps (their own epic); Today's empty habits list links as it does now
# Sensitive (DEVOPS.md list): none
# Branch: feature/tighten-the-look off the open release branch (the epic's one branch)
# Files: src/features/goals/GoalsScreen.tsx, src/features/habits/HabitsScreen.tsx, src/features/timer/TimerScreen.tsx, src/features/calendar/CalendarScreen.tsx, src/features/review/ReviewScreen.tsx, e2e/look.spec.ts
# Merge after: none
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: an empty Kaizen is mostly wallpaper, and it leaves you to work out what each page is for.
# Okufre's calls (guesses, not the owner's words): one plain sentence and one button per page, in Kaizen's calm voice, with no pictures or badges.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Empty pages show the first step
  As someone opening a page for the first time
  I want it to say what it is for and give me one button to start
  So that I don't leave because nothing is there

  Scenario: An empty page has one way to start
    Given I have no goals, habits, time entries or events
    When I open Goals, Habits, Timer or Year
    Then I see one sentence saying what the page is for
    And one button or box that starts the first item

  Scenario: Weekly Review with no data
    Given I have logged nothing this week
    When I open Weekly Review
    Then I see one line saying the review fills itself in as I log my days
    And the looking-back questions are still there to answer

  Scenario: The invitation goes away
    Given I added my first goal
    When I open Goals
    Then I see the goal and not the invitation

# Test script
# 1. An empty page has one way to start: automated test "An empty page has one way to start"
# 2. Weekly Review with no data: automated test "Weekly Review with no data"
# 3. The invitation goes away: automated test "The invitation goes away"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
