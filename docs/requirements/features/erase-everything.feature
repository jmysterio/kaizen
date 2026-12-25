# Status: draft
# Epic: Delete means delete
# Visual: yes (a new card in Settings)
# Security: yes (deletes everything the app holds)
# Labels: needs-approval, visual-change, sensitive-change
# Out of scope: erasing laptop copies or saved backup files; erasing other devices
# Sensitive (DEVOPS.md list): yes, deletes all data on the device. Waits for the owner's okay
# Branch: feature/delete-means-delete off the open release branch (the epic's one branch)
# Files: src/data/erase.ts, src/features/settings/SettingsScreen.tsx, src/data/erase.test.ts, e2e/deleted.spec.ts
# Merge after: none
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: there is no way to clear Kaizen before handing on a phone or starting over.
# Okufre's calls (guesses, not the owner's words): it asks you to type the word erase, offers a backup first, and turns the laptop connection off so an empty phone never sends anything.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Erase everything on this device
  As the person giving away my phone or starting fresh
  I want one button that erases all of Kaizen's data here
  So that nothing of mine is left behind

  Scenario: Everything is gone
    Given I have entries, habits, goals, my own photo, an unfinished draft and a laptop address
    When I choose Erase everything, type "erase" and confirm
    Then the app opens as if new
    And none of those are left in the app's stored data

  Scenario: It is hard to do by accident
    Given I opened Erase everything
    When I have not typed "erase"
    Then the confirm button can't be pressed
    And I am offered Back up now first

  Scenario: The laptop keeps its copies
    Given a laptop is connected
    When I erase everything
    Then no new copy is sent
    And I was told before confirming that copies on the laptop stay there

# Test script
# 1. Everything is gone: automated test "Everything is gone"
# 2. It is hard to do by accident: automated test "It is hard to do by accident"
# 3. The laptop keeps its copies: automated test "The laptop keeps its copies"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
