# Status: draft
# Epic: Its own name and words
# Visual: yes (a page's name and content change)
# Security: no (static words)
# Labels: needs-approval, visual-change
# Out of scope: removing habits people already added from the old page; legal advice
# Sensitive (DEVOPS.md list): none
# Branch: feature/own-name-and-words off the open release branch (the epic's one branch)
# Files: src/features/morning/content.ts, src/features/morning/MorningPages.tsx, src/app/routes.tsx, src/features/morning/content.test.ts, e2e/morning.spec.ts, PHILOSOPHY.md
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: a public app should stand on its own words, not on a book's name and headings.
# Okufre's calls (guesses, not the owner's words): it is built around Kaizen's own five questions from PHILOSOPHY.md, with a suggested habit for each. The owner can keep the current page's text in their own journal.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Kaizen's own habit ideas page
  As someone looking for a habit worth building
  I want ideas in Kaizen's own words
  So that the app teaches its own way of improving

  Scenario: The new page
    Given I open the page that was called 7 Habits
    When it loads
    Then it has a new name, and ideas grouped under Kaizen's five questions

  Scenario: Add an idea
    Given I am on that page
    When I tap Add on an idea and save
    Then it is in my habits

  Scenario: No borrowed names
    Given the built app
    When its text is searched for the old page's title and its seven headings
    Then none are found

# Test script
# 1. The new page: automated test "The new page"
# 2. Add an idea: automated test "Add an idea"
# 3. No borrowed names: automated test "No borrowed names"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
