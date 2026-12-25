# Status: draft
# Epic: Its own name and words
# Visual: yes (the app name, icon label and page title)
# Security: no (words only)
# Labels: needs-approval, visual-change
# Out of scope: the logo; changing the web address, which would strand data saved under the old one; registering a trademark
# Sensitive (DEVOPS.md list): none
# Branch: feature/own-name-and-words off the open release branch (the epic's one branch)
# Files: index.html, vite.config.ts, src/app/Shell.tsx, README.md, e2e/foundation.spec.ts
# Merge after: welcome
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: many App Store apps are already called Kaizen, so nobody could find this one.
# Okufre's calls (guesses, not the owner's words): the owner picks the name before this is built. Backup files keep their "kaizen" mark inside, so old backups still restore.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: A name of its own
  As someone searching the App Store
  I want the app to have a name of its own
  So that I find this one and not another Kaizen

  Scenario: The new name shows
    Given the owner chose a name
    When I add the app to my Home Screen
    Then the icon, the page title and the sidebar show that name

  Scenario: Old backups still work
    Given a backup made under the name Kaizen
    When I restore it in the renamed app
    Then all its records are there

  Scenario: Nothing on the phone is lost
    Given I have records from before the rename
    When I open the app after the update
    Then they are all still there

# Test script
# 1. The new name shows: automated test "The new name shows"
# 2. Old backups still work: automated test "Old backups still work"
# 3. Nothing on the phone is lost: automated test "Nothing on the phone is lost"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
