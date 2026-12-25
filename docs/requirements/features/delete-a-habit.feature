# Status: draft
# Epic: Delete means delete
# Visual: yes (a Delete button on archived habits)
# Security: yes (deletes private data)
# Labels: needs-approval, visual-change, sensitive-change
# Out of scope: deleting a habit that isn't archived; changing how Archive works
# Sensitive (DEVOPS.md list): yes, deletes data: uses the same delete as the other records. Waits for the owner's okay
# Branch: feature/delete-means-delete off the open release branch (the epic's one branch)
# Files: src/data/repos/habits.ts, src/data/repos/deleted.ts, src/features/habits/HabitsScreen.tsx, src/data/repos/habits.test.ts, e2e/habits.spec.ts
# Merge after: empty-pages-invite
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: a habit can be archived but never deleted, so it can't really be removed.
# Okufre's calls (guesses, not the owner's words): the habit goes to Recently deleted with its ticks, and time entries linked to it stay but lose the link when it is deleted forever.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Delete a habit and its history
  As the person cleaning up habits I no longer want recorded
  I want to delete an archived habit with its history
  So that it isn't on my phone forever

  Scenario: Delete an archived habit
    Given an archived habit with ticks
    When I tap Delete on it and confirm
    Then it leaves the Archived list and shows in Recently deleted

  Scenario: Restoring brings the history back
    Given a deleted habit is in Recently deleted
    When I tap Restore
    Then the habit is back in Archived with the same ticks

  Scenario: Tracked time stays
    Given I tracked time against a habit
    When I delete that habit forever
    Then the time still counts in my totals under its activity name

# Test script
# 1. Delete an archived habit: automated test "Delete an archived habit"
# 2. Restoring brings the history back: automated test "Restoring brings the history back"
# 3. Tracked time stays: automated test "Tracked time stays"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
