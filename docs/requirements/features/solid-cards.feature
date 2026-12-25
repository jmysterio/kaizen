# Status: draft
# Epic: Tighten the look
# Visual: yes (every card on every page changes)
# Security: no (looks only)
# Labels: needs-approval, visual-change
# Out of scope: choosing new pictures; changing the opening splash; the tab bar
# Sensitive (DEVOPS.md list): none
# Branch: feature/tighten-the-look off the open release branch (the epic's one branch)
# Design first: yes
# Files: src/index.css, src/components/Screen.tsx, src/components/styles.ts, DESIGN_SYSTEM.md, e2e/look.spec.ts
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: the painting shows through the cards and competes with the words.
# Okufre's calls (guesses, not the owner's words): this changes the owner's 2026-12-04 choice of 40% glass; merging this story is the yes to change it. DESIGN_SYSTEM.md section 9.4 already says not every card should look like frosted glass. How solid is Marie's call, shown to the owner first.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Cards solid enough to read
  As the person reading my own words back
  I want the cards to be solid enough that the painting never shows through the text
  So that I can read without effort in any light

  Scenario: Text is readable over every picture
    Given each of the ten bundled pictures in the theme it belongs to
    When I open Today, Journal, Goals, Weekly Review and Settings
    Then body text has a contrast of at least 4.5 to 1 against what is behind it, the WCAG AA level DESIGN_SYSTEM.md asks for

  Scenario: My own photo can't spoil the text
    Given I set a very busy photo of my own as the background
    When I open Today
    Then body text still has a contrast of at least 4.5 to 1

  Scenario: The painting is still there
    Given I open Today with no habits yet
    When I look below the last card
    Then I see the day's painting with nothing over it but the page tint

# Test script
# 1. Text is readable over every picture: automated test "Text is readable over every picture"
# 2. My own photo can't spoil the text: automated test "My own photo can't spoil the text"
# 3. The painting is still there: automated test "The painting is still there"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
