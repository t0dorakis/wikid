---
title: "Speed"
type: doc
description: "WikiD needs 29 ms for a first search over 1,200 pages without an index; other tools need 823 ms or more, but close much of the gap once their index exists."
created: 2026-12-29
updated: 2026-12-29
---
# Speed

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/speed-dark.svg">
  <img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/speed-light.svg" width="780" alt="First search over 1,200 pages: WikiD 29 ms, ripgrep 33 ms, hyalo 823 ms, okq 1,349 ms, plasma-ai/wiki 2,972 ms, qmd 3,150 ms">
</picture>

The gap is smaller once the other tools have built their index. The table shows the median time of a whole command on 1,200 made-up pages (16 MB), on an Apple M4 with 10 cores, in December 2026.

| Tool | First search | Repeated search | After one edit |
|---|---:|---:|---:|
| **WikiD 0.1.0** | **29 ms** | **25 ms** | **54 ms** |
| hyalo 0.26.1 | 823 ms | 863 ms | 853 ms |
| hyalo 0.26.1, saved index | 883 ms | 170 ms | 858 ms |
| okq 0.12.0 | 1,349 ms | 327 ms | 1,541 ms |
| qmd 2.9.0, `search` | 3,150 ms | 132 ms | 567 ms |
| plasma-ai/wiki 1.11.0 | 2,972 ms | 165 ms | 390 ms |
| ripgrep 16.0.0, no ranking | 33 ms | 17 ms | 55 ms |

"First search" includes building an index, for the tools that need one. "After one edit" includes updating it. The first and third columns come from only two and three runs, and other programs were running, so read small differences as noise.

The tools don't do the same work. hyalo, okq and qmd stem words, and WikiD doesn't. okq ranks sections instead of pages. qmd can also search by meaning, which this table leaves out. ripgrep only lists matching lines. The table compares speed and says nothing about which results are better.

## Repeat the test yourself

Use your own copies of the tools:

```sh
node bench/corpus.mjs /tmp/bench-wiki
WIKID=$PWD/wikid RG=$(which rg) node bench/compare.mjs /tmp/bench-wiki
```
