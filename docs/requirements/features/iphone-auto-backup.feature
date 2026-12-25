# Status: draft
# Epic: A real iPhone app
# Visual: yes (the Backup card)
# Security: yes (a new way data leaves the app)
# Labels: needs-approval, visual-change, sensitive-change
# Out of scope: a Kaizen server; syncing two phones; Android
# Sensitive (DEVOPS.md list): yes: private data is copied to a new place. Waits for the owner's okay
# Branch: feature/iphone-app off the open release branch (the epic's one branch)
# Hard: yes
# Files: src/data/autoBackup.ts, src/features/settings/SettingsScreen.tsx, src/data/repos/safety.ts, ios/, e2e/safety.spec.ts
# Merge after: privacy-and-help
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: strangers won't run a laptop receiver, and most people never tap Back up.
# Okufre's calls (guesses, not the owner's words): it saves a dated file to a folder the person picks in the Files app, so they choose between their phone and their own iCloud. Off until they turn it on. Whether to offer iCloud at all is the owner's decision, because it is Apple's server. How many files to keep is also the owner's number.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Backups that happen by themselves
  As the person who will never remember to back up
  I want a copy saved to a place I chose after I use the app
  So that a lost phone doesn't mean a lost journal

  Scenario: Turn it on
    Given automatic backup is off
    When I turn it on and pick a folder
    Then a backup file is there
    And the Backup card shows the folder and the time

  Scenario: A new copy after changes
    Given automatic backup is on and I wrote an entry
    When I leave the app
    Then a newer backup file is in the folder, and the older one is still there

  Scenario: The folder is gone
    Given automatic backup is on and its folder was deleted
    When the next backup runs
    Then Today says the backup failed and asks me to pick a folder

  Scenario: Off means off
    Given I never turned automatic backup on
    When I use the app for a day
    Then no file is saved anywhere

# Test script
# 1. Turn it on: manual on the iPhone: turn it on, pick a folder, open Files -> expect the backup file
# 2. A new copy after changes: manual on the iPhone: write an entry, leave the app, open Files -> expect a newer file beside the old one
# 3. The folder is gone: automated test "The folder is gone"
# 4. Off means off: automated test "Off means off"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
