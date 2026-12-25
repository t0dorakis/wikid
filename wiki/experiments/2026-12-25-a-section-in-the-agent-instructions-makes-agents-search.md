---
title: "A section in the agent instructions makes agents search"
type: experiment
created: 2026-12-25
updated: 2026-12-25
status: validated
relations:
  supersedes: []
  related:
    - "decisions/2026-12-25-agents-read-the-guide-from-the-program"
---
# A section in the agent instructions makes agents search

## Problem

A wiki helps only when agents search it before they work and add to it afterwards.

## Evidence

In a sample repository with 8 source files, all 18 runs read the whole wiki, with or without instructions. A small repository can't show a difference.

## Intervention

A sample shop with 66 source files and 43 wiki pages. Sonnet 5.6 got three tasks: add a discount, speed up the search, and choose an export format. Each task ran three times with only the wiki, with the skill in `.claude/skills`, and with the section from the setup guide in `CLAUDE.md`.

## Hypothesis

The section makes agents use `wikid find` more often than the skill does.

## Expected outcome

At least 7 of 9 runs with the section use `find`.

## Measurement

| | Only the wiki | Skill | Section |
|---|---|---|---|
| Used `wikid find` | 1 of 9 | 2 of 9 | 8 of 9 |
| Read a wiki page before the first change | 7 of 9 | 8 of 9 | 9 of 9 |
| Recorded the experiment in the search task | 1 of 3 | 3 of 3 | 3 of 3 |

## Learnings

- The section changes how agents search. The skill alone doesn't.
- Agents often find the wiki anyway, because `grep` finds its pages in a repository of this size.
- Nine runs per variant are few, so only the difference in the first row is clear.
