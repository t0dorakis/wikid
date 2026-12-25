---
title: "Search reads every file fresh"
type: decision
description: "Search keeps no index and no cache, because agents change a page and search again at once, and an old index would give old answers."
created: 2026-12-24
updated: 2026-12-24
status: accepted
relations:
  supersedes: []
  related:
    - "experiments/2026-12-24-split-words-64-bytes-at-a-time"
---
# Search reads every file fresh

## Context

Agents change pages and search again in the same minute. An index must be updated after every change, and a forgotten update gives old answers. Other tools answer a repeated search from an index in 130 to 330 ms, but their first search takes 0.8 to 3 seconds.

## Decision

`find` reads all configured files on every call, spread over the processor cores. There is no index, no cache and no background process.

## Consequences

- An answer always shows the current files.
- One search over 1,200 pages takes about 25 ms on an Apple M4.
- The time grows with the size of the wiki. Every change to `corpus`, `words` or `search` needs a measurement with `bench/compare.mjs`.
