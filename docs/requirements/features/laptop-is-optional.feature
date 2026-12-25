# Status: draft
# Epic: Safe without a laptop
# Visual: yes (Settings changes order and words)
# Security: no (moves a card, sends nothing new)
# Labels: needs-approval, visual-change
# Out of scope: changing how copies are sent; an installer for other people's laptops
# Sensitive (DEVOPS.md list): none
# Branch: feature/safe-without-laptop off the open release branch (the epic's one branch)
# Files: src/features/settings/SettingsScreen.tsx, src/features/settings/Laptop.tsx, e2e/laptop.spec.ts
# Merge after: erase-everything
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: the laptop card needs a private network and a receiver that only the owner has set up, so it would confuse anyone else.
# Okufre's calls (guesses, not the owner's words): it moves into a closed "Advanced" part of Settings, and opens by itself for anyone who already has an address saved.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: The laptop is an extra, not the plan
  As someone with no laptop set up
  I want Settings to put the backup file first and keep the laptop out of my way
  So that I don't think Kaizen needs something I don't have

  Scenario: A new person sees backup first
    Given no laptop address is saved
    When I open Settings
    Then I see Backup, and the laptop card is inside a closed Advanced section

  Scenario: Nothing changes for me
    Given a laptop address is saved
    When I open Settings after the update
    Then the laptop card is open with its status
    And copies keep arriving without typing the address again

# Test script
# 1. A new person sees backup first: automated test "A new person sees backup first"
# 2. Nothing changes for me: automated test "Nothing changes for me"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
