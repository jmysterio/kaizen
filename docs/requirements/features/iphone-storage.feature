# Status: draft
# Epic: A real iPhone app
# Visual: no
# Security: yes (changes where all private data is stored)
# Labels: needs-approval, sensitive-change
# Out of scope: the web app's storage, which stays as it is; syncing between devices; moving data out of the web app without a backup file
# Sensitive (DEVOPS.md list): yes, database change: records live in SQLite in the iPhone app. Waits for the owner's okay
# Branch: feature/iphone-app off the open release branch (the epic's one branch)
# Hard: yes
# Files: src/data/db.ts, src/data/repo.ts, src/data/backup.ts, src/data/repos/, src/data/data.test.ts, package.json
# From: the owner's request, 2026-12-25, to turn the App Store plan into a backlog
# Why: the phone may clear a web page's storage when space runs low, and a journal can't live on that.
# Okufre's calls (guesses, not the owner's words): screens don't change, because only src/data touches the database. The file is protected by the iPhone's own encryption. People move over with a backup file.
# Definition of done: see "Definition of done" in Agent Hub's agents/solution-architect.md

Feature: Safer storage in the iPhone app
  As the person keeping years of journal here
  I want my data in the app's own protected storage
  So that the phone never clears it to save space

  Scenario: My web data moves over
    Given a backup from the web app
    When I restore it in the iPhone app
    Then every table has the same number of records as the backup

  Scenario: It survives a restart
    Given I wrote an entry in the iPhone app
    When I force it closed, restart the phone and open it
    Then the entry is there

  Scenario: A save that fails half way
    Given a restore is interrupted half way
    When I open the app again
    Then I have the data from before the restore, with nothing missing or doubled

  Scenario: Same rules on both
    Given the data tests
    When they run against the web storage and the iPhone storage
    Then they all pass on both

# Test script
# 1. My web data moves over: automated test "My web data moves over"
# 2. It survives a restart: manual: write an entry on the iPhone, force the app closed, restart the phone, open it -> expect the entry
# 3. A save that fails half way: automated test "A save that fails half way"
# 4. Same rules on both: automated test "Same rules on both"
