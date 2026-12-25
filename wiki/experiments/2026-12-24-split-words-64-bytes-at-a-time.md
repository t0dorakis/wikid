---
title: "Split words 64 bytes at a time"
type: experiment
description: "Splitting text into words 64 bytes at a time made search 20% faster; opening files is now the largest cost, so start there next."
created: 2026-12-24
updated: 2026-12-24
status: validated
ends: 2026-12-24
relations:
  supersedes: []
  related:
    - "decisions/2026-12-24-search-reads-every-file-fresh"
---
# Split words 64 bytes at a time

## Result

- The search got 20% faster and used a third less processor time. All outputs stayed the same, so we kept the change.
- The gain was smaller than expected, because opening the files then became the largest cost, at 30%.

## Valid for

A search over about 1,200 short pages on an Apple M4 with ten cores. Measure again when Blood gets faster file access, or for a wiki with few and long pages.

## Problem

A search over a real wiki took about 24 ms, and we wanted it as fast as possible.

- Baseline: 16 of the 24 ms went into reading and scanning the files. That is about 100 ms of work, spread over ten cores.
- Observation window: one evening of paired runs on an Apple M4.
- Source: timers in a throwaway copy, and the profiler of Blood.

## Change

Classify 64 bytes at once instead of one, hash short words with a cheaper function, and keep one lookup table instead of two. The code is in `src/words.blood`.

**What we expected:** Splitting words dominates the scan, so a faster splitter cuts the scan time by about half.

## Decision rule

- Primary target: a shorter median time for a whole search.
- Guardrail: all 131 comparison commands print the same text as before.

## Measurement

- Method: run the old and the new program in turns, so that other load on the machine hits both.
- Decision rule: keep the change only if the search gets faster and no output changes.
