# Status: draft
# Epic: Its own name and words
# Visual: yes (words on the splash and Affirmations page)
# Security: no (static words)
# Labels: needs-approval, visual-change
# Out of scope: letting people add their own affirmations; a new look for the splash
# Sensitive (DEVOPS.md list): none
# Branch: feature/own-name-and-words off the open release branch (the epic's one branch)
# Files: src/features/morning/content.ts, src/features/morning/MorningPages.tsx, src/features/morning/content.test.ts, docs/content-sources.md
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: eleven of the lines have no recorded source, and a public app needs to know where its words came from.
# Okufre's calls (guesses, not the owner's words): each line is kept with a source that allows it, reworded as our own, or replaced. The owner approves the final list.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Every affirmation has a known source
  As the owner publishing this app
  I want to know where every line on the splash came from
  So that I'm not publishing someone else's words by accident

  Scenario: Every line is accounted for
    Given the list of affirmations in the app
    When the content test runs
    Then every line has an entry in docs/content-sources.md saying original, public domain with its source, or used with permission

  Scenario: A new line without a source is caught
    Given someone adds a line with no source
    When the content test runs
    Then it fails and names the line

# Test script
# 1. Every line is accounted for: automated test "Every line is accounted for"
# 2. A new line without a source is caught: automated test "A new line without a source is caught"
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
