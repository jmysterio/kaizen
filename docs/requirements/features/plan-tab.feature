# Status: draft
# Epic: Tighten the look
# Visual: yes (the tab bar and the More page change)
# Security: no (moves links, changes no data)
# Labels: needs-approval, visual-change
# Out of scope: removing any page; changing what is on Goals, Weekly Review or Year; the desktop sidebar's list of pages
# Sensitive (DEVOPS.md list): none
# Branch: feature/tighten-the-look off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/app/routes.tsx, src/app/Shell.tsx, src/features/more/MoreScreen.tsx, e2e/foundation.spec.ts
# Merge after: none
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: Goals and Weekly Review are what make Kaizen different, and they are buried under More.
# Okufre's calls (guesses, not the owner's words): the fifth tab changes from More to Plan. It lists Goals, Weekly Review and Year first, and Affirmations, 7 Habits and Settings under them, so no other tab loses its place.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Goals and Weekly Review one tap away
  As the person planning my year and week
  I want Goals and Weekly Review to sit under a tab named for them
  So that I use them every week instead of forgetting they exist

  Scenario: The fifth tab is Plan
    Given I am on any page on the iPhone
    When I look at the tab bar
    Then I see Today, Journal, Habits, Timer and Plan

  Scenario: Planning pages come first
    Given I tap Plan
    When the page opens
    Then Goals, Weekly Review and Year are at the top
    And Affirmations, 7 Habits and Settings are below them

  Scenario: Old links still work
    Given I saved a link to the More page
    When I open it
    Then I land on the Plan page

# Test script
# 1. The fifth tab is Plan: automated test "The fifth tab is Plan"
# 2. Planning pages come first: automated test "Planning pages come first"
# 3. Old links still work: automated test "Old links still work"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
