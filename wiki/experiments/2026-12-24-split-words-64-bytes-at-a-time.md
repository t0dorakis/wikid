---
title: "Split words 64 bytes at a time"
type: experiment
created: 2026-12-24
updated: 2026-12-24
status: validated
relations:
  supersedes: []
  related:
    - "decisions/2026-12-24-search-reads-every-file-fresh"
---
# Split words 64 bytes at a time

## Problem

A search over a real wiki took about 24 ms, and we wanted it as fast as possible.

## Evidence

- Baseline: 16 of the 24 ms went into reading and scanning the files. That is about 100 ms of work, spread over ten cores.
- Observation window: one evening of paired runs on an Apple M4.
- Source: timers in a throwaway copy, and the profiler of Blood.

## Intervention

Classify 64 bytes at once instead of one, hash short words with a cheaper function, and keep one lookup table instead of two. The code is in `src/words.blood`.

## Hypothesis

Splitting words dominates the scan, so a faster splitter cuts the scan time by about half.

## Expected outcome

- Primary target: a shorter median time for a whole search.
- Guardrail: all 131 comparison commands print the same text as before.

## Measurement

- Method: run the old and the new program in turns, so that other load on the machine hits both.
- Decision rule: keep the change only if the search gets faster and no output changes.

## Learnings

- The search got 20% faster and used a third less processor time. All outputs stayed the same, so we kept the change.
- The gain was smaller than expected, because opening the files then became the largest cost, at 30%.
