# Status: draft
# Epic: Delete means delete
# Visual: yes (new buttons on the Recently deleted page)
# Security: yes (permanently deletes private data)
# Labels: needs-approval, visual-change, sensitive-change
# Out of scope: deleting from copies already on a laptop or in saved files; a Delete button for habits (its own story)
# Sensitive (DEVOPS.md list): yes, deletes data for good: the words are wiped and can't be recovered. Waits for the owner's okay
# Branch: feature/delete-means-delete off the open release branch (the epic's one branch)
# Hard: yes
# Files: src/data/repo.ts, src/data/types.ts, src/data/repos/deleted.ts, src/features/settings/Deleted.tsx, src/data/repos/deleted.test.ts, e2e/deleted.spec.ts
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: when someone deletes a journal entry, its words should be gone.
# Okufre's calls (guesses, not the owner's words): a blank marker stays (the id and dates, no words or answers), so an old backup can't bring the entry back and the laptop's record count doesn't drop and raise a false alarm.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Delete forever
  As the person who wrote something I no longer want kept
  I want to delete it for good
  So that nobody who gets my phone or a new backup can read it

  Scenario: The words are gone
    Given a journal entry is in Recently deleted
    When I tap Delete forever and confirm
    Then it leaves the list
    And its text and answers are nowhere in the app's stored data

  Scenario: It asks first
    Given an entry is in Recently deleted
    When I tap Delete forever
    Then I am told this can't be undone
    And nothing is removed until I confirm

  Scenario: Empty the whole list
    Given three things are in Recently deleted
    When I tap Delete all forever and confirm
    Then the list says "Nothing here"

  Scenario: An old backup doesn't bring it back
    Given I saved a backup, then deleted one of its entries forever
    When I restore that backup with Merge
    Then the entry is still gone

# Test script
# 1. The words are gone: automated test "The words are gone"
# 2. It asks first: automated test "It asks first"
# 3. Empty the whole list: automated test "Empty the whole list"
# 4. An old backup doesn't bring it back: automated test "An old backup doesn't bring it back"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
