---
title: "A section in the agent instructions makes agents search"
type: experiment
description: "A short section in the instructions that agents always load made 8 of 9 runs search the wiki; the skill alone reached 2 of 9."
created: 2026-12-25
updated: 2026-12-25
status: validated
ends: 2026-12-25
relations:
  supersedes: []
  related:
    - "decisions/2026-12-25-agents-read-the-guide-from-the-program"
---
# A section in the agent instructions makes agents search

## Result

- The section changes how agents search. The skill alone doesn't.
- Agents often find the wiki anyway, because `grep` finds its pages in a repository of this size.
- Nine runs per variant are few, so only the difference in the first row is clear.

## Valid for

Claude Sonnet 5.6 in a repository with 66 source files and 43 pages. Measure again when agents start to load skills by themselves.

## Problem

A wiki helps only when agents search it before they work and add to it afterwards.

In a sample repository with 8 source files, all 18 runs read the whole wiki, with or without instructions. A small repository can't show a difference.

## Change

A sample shop with 66 source files and 43 wiki pages. Sonnet 5.6 got three tasks: add a discount, speed up the search, and choose an export format. Each task ran three times with only the wiki, with the skill in `.claude/skills`, and with the section from the setup guide in `CLAUDE.md`.

**What we expected:** The section makes agents use `wikid find` more often than the skill does.

## Decision rule

At least 7 of 9 runs with the section use `find`.

## Measurement

| | Only the wiki | Skill | Section |
|---|---|---|---|
| Used `wikid find` | 1 of 9 | 2 of 9 | 8 of 9 |
| Read a wiki page before the first change | 7 of 9 | 8 of 9 | 9 of 9 |
| Recorded the experiment in the search task | 1 of 3 | 3 of 3 | 3 of 3 |
