# Status: draft
# Epic: A real iPhone app
# Visual: yes (the launch screen and app icon)
# Security: yes (signing keys and a new outside service)
# Labels: needs-approval, visual-change, sensitive-change
# Out of scope: the App Store listing; reminders, Face ID and backup (their own stories); Android
# Sensitive (DEVOPS.md list): yes: a yearly paid Apple membership, signing keys, CI and a big new dependency (Capacitor). Waits for the owner's okay
# Branch: feature/iphone-app off the open release branch (the epic's one branch)
# Hard: yes
# Files: capacitor.config.ts, ios/, package.json, vite.config.ts, .github/workflows/ios.yml, docs/iphone-build.md, DECISIONS.md, CLAUDE.md
# Merge after: none
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: Apple doesn't accept a repackaged website, and reminders and safer storage need a real app.
# Okufre's calls (guesses, not the owner's words): this reverses the 2026-11-23 "PWA only, no native shell" decision, so the owner decides that first. It wraps today's code with Capacitor, builds on a hosted Mac, and the web app keeps working beside it. Keys live in GitHub secrets, never in this public repo.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Kaizen as an installed iPhone app
  As the owner
  I want Kaizen to install on my iPhone as a real app through TestFlight
  So that I can try it there before anyone else does

  Scenario: The same app, installed
    Given a build from the release branch
    When I install it and open every tab with no connection
    Then each page opens as it does on the web

  Scenario: The web app still works
    Given the iPhone build was added
    When the web end-to-end tests run
    Then they all pass

  Scenario: No keys in the repo
    Given the build's signing keys
    When the repo and the build log are searched
    Then no key, certificate or password is found

# Test script
# 1. The same app, installed: manual: install from TestFlight, turn on Airplane Mode, open every tab -> expect each page to open
# 2. The web app still works: automated: the existing Playwright suite
# 3. No keys in the repo: automated: the secret scan, plus a search of the build log
# Phone check: walk the same steps on the iPhone in Morning, Daytime and Evening -> expect the results above.
