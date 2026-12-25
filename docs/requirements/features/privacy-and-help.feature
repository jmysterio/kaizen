# Status: draft
# Epic: Its own name and words
# Visual: yes (a new page under Settings)
# Security: yes (tells people what is stored and sent)
# Labels: needs-approval, visual-change
# Out of scope: tracking or crash reporting; a chat or ticket system
# Sensitive (DEVOPS.md list): none
# Branch: feature/own-name-and-words off the open release branch (the epic's one branch)
# Files: src/features/settings/About.tsx, src/features/settings/SettingsScreen.tsx, src/app/routes.tsx, public/privacy.html, e2e/about.spec.ts
# Merge after: restore-at-start
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: Apple requires a privacy policy inside the app, and strangers need somewhere to ask for help.
# Okufre's calls (guesses, not the owner's words): the contact is an address made for this app, never a personal one, and the owner sets it up first. The error report only holds what Diagnostics already shows, and the person sends it themselves.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Privacy, help and credits
  As someone deciding whether to trust this app
  I want to read what it keeps, get help and see credits in one place
  So that I know who has my data, and that it's me

  Scenario: Read the privacy policy offline
    Given I have no connection
    When I open Privacy and help in Settings
    Then I can read what is stored, where it is stored, and how to delete it

  Scenario: Send an error report
    Given the app logged an error
    When I tap Share error report
    Then the share sheet opens with the app version and the logged errors
    And no journal, habit or goal text is in it

  Scenario: Credits
    Given I open Privacy and help
    When I scroll to Credits
    Then I see the fonts, icons and picture tools the app uses, with their licenses

# Test script
# 1. Read the privacy policy offline: automated test "Read the privacy policy offline"
# 2. Send an error report: automated test "Send an error report"
# 3. Credits: automated test "Credits"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
