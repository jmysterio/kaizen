# Status: draft
# Epic: Safe without a laptop
# Visual: no
# Security: yes (changes how a restore reads a file)
# Labels: needs-approval, sensitive-change
# Out of scope: opening a newer backup in an older app, which is refused today and stays refused
# Sensitive (DEVOPS.md list): yes, data migrations: restored records are upgraded before they are saved. Waits for the owner's okay
# Branch: feature/safe-without-laptop off the open release branch (the epic's one branch)
# Hard: yes
# Files: src/data/backup.ts, src/data/db.ts, src/data/data.test.ts, src/data/migrations.test.ts
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: a restore loads old records as they are, so the first change to the data's shape would break every older backup.
# Okufre's calls (guesses, not the owner's words): each schema version's upgrade step runs on the file's records first. Built before the first schema change, and proved with a made-up next version in the tests.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: An old backup opens in a newer app
  As the person restoring a backup from long ago
  I want it to be brought up to date as it loads
  So that an old file is as good as a new one

  Scenario: An older backup is upgraded
    Given a backup from an older schema version and an app one version newer that renames a field
    When I restore it
    Then every record is there with the new field name

  Scenario: A failed upgrade changes nothing
    Given an older backup with a record the upgrade can't read
    When I restore it
    Then I see that the backup couldn't be restored
    And what was on the device is unchanged

  Scenario: Today's backups still work
    Given a backup made by the current version
    When I restore it with Merge or Replace
    Then the result is the same as before this change

# Test script
# 1. An older backup is upgraded: automated test "An older backup is upgraded"
# 2. A failed upgrade changes nothing: automated test "A failed upgrade changes nothing"
# 3. Today's backups still work: automated test "Today's backups still work"
