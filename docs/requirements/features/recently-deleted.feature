# Status: draft
# Epic: Delete means delete
# Visual: yes (a new page under Settings)
# Security: yes (shows and restores deleted private records)
# Labels: needs-approval, visual-change
# Out of scope: deleting forever (next story); emptying by itself after some days, which needs a number from the owner
# Sensitive (DEVOPS.md list): none: reads and clears the existing deletedAt mark, no schema change
# Branch: feature/delete-means-delete off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/data/repo.ts, src/data/repos/deleted.ts, src/features/settings/Deleted.tsx, src/features/settings/SettingsScreen.tsx, src/data/repos/deleted.test.ts, e2e/deleted.spec.ts
# Merge after: none
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: Delete only hides a record today, and there is no way to see it or bring it back.
# Okufre's calls (guesses, not the owner's words): it covers journal entries, goals, events and time entries, the four things with a Delete button. Unticked habits and cleared daily goals are not listed.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Recently deleted
  As the person who tapped Delete by mistake
  I want to see what I deleted and bring it back
  So that a slip doesn't cost me an entry

  Scenario: A deleted entry can come back
    Given I deleted a journal entry
    When I open Recently deleted in Settings and tap Restore on it
    Then the entry is back in my journal with its text and its original date

  Scenario: The list says what each thing is
    Given I deleted a goal, an event and a time entry
    When I open Recently deleted
    Then each one shows its kind, its title or first words, and the day I deleted it

  Scenario: Nothing deleted
    Given I have deleted nothing
    When I open Recently deleted
    Then I see "Nothing here"

# Test script
# 1. A deleted entry can come back: automated test "A deleted entry can come back"
# 2. The list says what each thing is: automated test "The list says what each thing is"
# 3. Nothing deleted: automated test "Nothing deleted"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
