---
title: "WikiD helps in a large repository without moving a page"
type: experiment
description: "One configuration file and one rule for agents raised good plans from 35 to 47 of 60 in a large repository; a new sentence on each page added nothing more."
created: 2026-12-26
updated: 2026-12-26
status: running
goal: knowledge
relations:
  supersedes: []
  related:
    - "decisions/2026-12-26-pages-can-stay-next-to-the-code"
    - "experiments/2026-12-25-one-sentence-per-page-carries-old-lessons-into-new-work"
---
# WikiD helps in a large repository without moving a page

## Result

A repository can start with a configuration file and one rule in its agent instructions. It doesn't have to move or change its pages first.

- **More plans use the old lesson:** 47 of 60 with WikiD and 35 of 60 without it. Nine requests got better and none got worse (p = 0.004).
- **All 60 runs searched with `wikid find`.** The right page was opened in 49 runs, and in 29 runs without WikiD.
- **A sentence for each page brought no further gain:** also 47 of 60. A model wrote these sentences, and `find` showed them instead of the first paragraph.
- **The price is small:** 11% more new tokens per plan, and the same number of tool calls. That is just above our limit of 10%.
- Ten plans of 60 still made the known mistake.

We need a second repository before we call this `validated`.

## Valid for

Claude Sonnet 5.6 and one private repository with 284 pages in the folders of its packages. Many of its runbooks are in German. Every request had a fitting page.

## Problem

A large repository rarely starts with an empty wiki. Moving hundreds of pages and giving them new headers costs a lot, and nobody knows whether it helps.

## Change

- **Without WikiD:** the repository as it is. Its instructions name some guides, but no specs, decisions or runbooks.
- **With WikiD:** a configuration that finds the pages through `alsoIn`, and three sentences in the instructions: run `find` once, treat a page as evidence, and write a line `Past work:`.
- **With sentences:** the same, and a `description` in 282 of 284 pages.

**What we expected:** The sentences bring the main gain. That was wrong here.

## Decision rule

We fixed no number before the test, although `GOALS.md` asks for one. We judge the result by its general rules: more good plans by more than chance, and at most 10% more new tokens. The first holds, and the second is missed by one point.

## Measurement

30 requests come from 12 specs, 6 decisions and 12 runbooks. A model wrote them from the pages, and they never mention a page. Each request ran twice per version on 26 December 2026. Another model judged the plans without knowing the version.

| Good plans | Without | With WikiD | With sentences |
|---|---|---|---|
| Spec | 9 of 24 | 15 of 24 | 15 of 24 |
| Decision | 8 of 12 | 9 of 12 | 9 of 12 |
| Runbook | 18 of 24 | 23 of 24 | 23 of 24 |

| Mean per plan | Without | With WikiD | With sentences |
|---|---|---|---|
| Tool calls | 11.6 | 11.1 | 10.6 |
| New tokens | 33.7k | 37.5k | 36.0k |
| Cached tokens | 156k | 161k | 176k |

## Failed attempts

Three earlier rounds proved nothing. The test agents ran in a temporary folder and never got the instructions, so almost nobody searched.
