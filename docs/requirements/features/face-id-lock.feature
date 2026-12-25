# Status: draft
# Epic: A real iPhone app
# Visual: yes (a lock screen and a setting)
# Security: yes (controls who can open the app)
# Labels: needs-approval, visual-change, sensitive-change
# Out of scope: a separate Kaizen password; encrypting backup files; locking single entries
# Sensitive (DEVOPS.md list): yes: sign-in and permissions. Waits for the owner's okay
# Branch: feature/iphone-app off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/features/lock/Lock.tsx, src/app/Shell.tsx, src/features/settings/SettingsScreen.tsx, ios/, e2e/lock.spec.ts
# Merge after: store-name, privacy-and-help
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: a journal shouldn't be readable by whoever borrows your unlocked phone.
# Okufre's calls (guesses, not the owner's words): off until turned on, and it falls back to the phone's passcode. When to lock again is the owner's number; until then it locks every time the app leaves the screen.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Lock Kaizen with Face ID
  As the person who hands my phone to others
  I want Kaizen to ask for Face ID before it opens
  So that they can't read my journal

  Scenario: Someone else opens it
    Given the lock is on
    When a person whose face the phone doesn't know opens Kaizen
    Then they see the lock screen and none of my words

  Scenario: Hidden in the app switcher
    Given the lock is on
    When I open the phone's app switcher
    Then Kaizen's preview shows no entries, habits or goals

  Scenario: Face ID fails for me
    Given the lock is on and Face ID doesn't work
    When I enter the phone's passcode
    Then Kaizen opens

  Scenario: Turning it off needs me
    Given the lock is on
    When someone tries to turn it off in Settings
    Then Face ID or the passcode is asked for first

# Test script
# 1. Someone else opens it: manual on the iPhone: ask someone else to open Kaizen -> expect the lock screen
# 2. Hidden in the app switcher: manual on the iPhone: open the app switcher -> expect a blank preview
# 3. Face ID fails for me: manual on the iPhone: cover the camera, enter the passcode -> expect Kaizen to open
# 4. Turning it off needs me: automated test "Turning it off needs me"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
