# Status: draft
# Epic: A real iPhone app
# Visual: no
# Security: launch (the first iPhone build other people can use)
# Labels: needs-approval, sensitive-change
# Out of scope: the public App Store release and its price; collecting usage numbers
# Sensitive (DEVOPS.md list): yes: other people's private data is in the app for the first time. Waits for the owner's okay
# Branch: feature/iphone-app off the open release branch (the epic's one branch)
# Files: docs/security-check.md, docs/iphone-build.md, docs/release-checklist.md
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: a few outside testers find what the owner has stopped noticing, before the public does.
# Okufre's calls (guesses, not the owner's words): Vera's launch check runs first. If the owner invites people to the web app before this, her launch check moves up to before that.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: The first people who aren't me
  As the owner
  I want a small group to test the iPhone app through TestFlight
  So that strangers find the problems before the App Store does

  Scenario: The security check comes first
    Given the build meant for testers
    When docs/security-check.md is read
    Then every rule and attack has a result, with no fail the owner hasn't accepted in writing

  Scenario: Nobody's words reach us
    Given a tester uses the app for a day with no backup set up
    When the app's network traffic is recorded
    Then no journal, habit, goal or time data leaves the phone

  Scenario: A tester can leave
    Given a tester wants out
    When they use Erase everything
    Then none of their records are left in the app

  Scenario: The store questions are answered
    Given docs/release-checklist.md
    When I read it
    Then Apple's current rules on privacy, age rating and who sells the app each have an answer and the date they were checked

# Test script
# 1. The security check comes first: automated: Agent Hub's launch check script reads docs/security-check.md
# 2. Nobody's words reach us: manual: record the traffic of a test phone for a day -> expect no personal data in it
# 3. A tester can leave: manual on a test phone: Erase everything -> expect the app to open as new
# 4. The store questions are answered: manual: read the checklist against Apple's pages -> expect an answer and a date for each
