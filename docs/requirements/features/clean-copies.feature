# Status: draft
# Epic: Delete means delete
# Visual: yes (one line of words on the Backup and Laptop cards)
# Security: yes (changes what is exported and sent)
# Labels: needs-approval, visual-change
# Out of scope: changing or deleting old laptop files or old backups; changing the receiver
# Sensitive (DEVOPS.md list): none: Kaizen already sends this data, this sends less of it
# Branch: feature/delete-means-delete off the open release branch (the epic's one branch)
# Files: src/data/backup.ts, src/data/laptopSync.ts, src/features/settings/SettingsScreen.tsx, src/features/settings/Laptop.tsx, src/data/data.test.ts, src/data/laptopSync.test.ts, e2e/laptop.spec.ts
# Merge after: none
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: entries deleted in the app still travel, with their full text, in every backup and laptop copy.
# Okufre's calls (guesses, not the owner's words): anything in Recently deleted goes into a copy as a blank marker. The price is that a restore can't bring back something that was already deleted when the copy was made.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Deleted words stay out of new copies
  As the person who deletes something private
  I want new backups and laptop copies to leave out its words
  So that deleting it on my phone also stops it spreading

  Scenario: A new backup has no deleted words
    Given I deleted a journal entry
    When I tap Back up now
    Then the saved file does not contain the entry's text or answers

  Scenario: A new laptop copy has no deleted words
    Given a laptop is connected and I deleted a journal entry
    When the next copy is sent
    Then the copy does not contain the entry's text or answers
    And the laptop does not report fewer records

  Scenario: Old copies are named honestly
    Given I open Settings
    When I read the Backup and Laptop cards
    Then they say that copies made earlier still hold what was in them

# Test script
# 1. A new backup has no deleted words: automated test "A new backup has no deleted words"
# 2. A new laptop copy has no deleted words: automated test "A new laptop copy has no deleted words"
# 3. Old copies are named honestly: automated test "Old copies are named honestly"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
