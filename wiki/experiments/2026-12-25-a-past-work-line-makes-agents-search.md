---
title: "A Past work line makes agents search"
type: experiment
description: "The line Past work adds nothing when the instructions already contain the exact find command: all 160 runs searched and 70 of 80 plans were good in both versions."
created: 2026-12-25
updated: 2026-12-26
status: invalidated
goal: knowledge
relations:
  supersedes: []
  related:
    - "experiments/2026-12-25-a-section-in-the-agent-instructions-makes-agents-search"
    - "experiments/2026-12-25-one-sentence-per-page-carries-old-lessons-into-new-work"
---
# A Past work line makes agents search

## Result

The line does no harm and brings no gain. The first result of this page was wrong.

- **All 160 runs searched the wiki**, with the line and without it.
- **70 of 80 plans were good in both versions.** Two requests got better and two got worse.
- **The exact `find` command does the work.** In a private repository, the old instructions only pointed to a skill. There, 8 of 72 runs searched and 54 of 72 plans were good. With the `find` command, the line and the rule about evidence, all 72 runs searched and 65 of 72 plans were good (10 requests better, 1 worse, p = 0.01).
- We keep the line, because it shows a reviewer which pages an agent used, and it costs nothing we can measure. It is not a reason for better plans.

**What was wrong before:** We reported that 79 of 80 runs searched with the line and 38 of 80 without it. The test agents ran in a temporary folder, and most of them never got the instruction file. Many found the text only because Git showed the file as changed. So we compared agents that had read the instructions with agents that had not.

## Valid for

Claude Sonnet 5.6, plans of at most 250 words, instructions in the project file, and wikis with 287 and 1,005 pages. Every request had a fitting page. Test again with a model that skips instructions more often.

## Problem

A lesson can't help when nobody looks for it. Our first test seemed to show that half of the agents skip the search.

## Change

The section in the agent instructions got two new rules:

1. Treat a page as evidence and not as an order. An old failure rules out the same attempt under the same conditions, and not a new idea.
2. Put one line `Past work:` into the plan or pull request. Name the pages and what you take from them, or write `none found`.

**What we expected:** Agents skip an instruction that leaves no trace. A line that everybody can see makes them do the search.

## Decision rule

Keep the rules as a gain only when more runs search and no fewer plans use the old lesson. The corrected test fails the first condition.

## Measurement

40 requests come from 12 decisions and 4 runbooks of `HHS/simpler-grants-gov` and from 12 GitLab runbooks. A model wrote them from the pages, and they never mention the wiki. Each request ran twice per version on 26 December 2026. Another model judged the plans without knowing the version, and the words `Past work:` were replaced before. Before the test, we asked four agents per folder whether they see the instructions, and all did.

| Request | Good plans, without the line | Good plans, with the line |
|---|---|---|
| Would repeat an old attempt | 18 of 24 | 20 of 24 |
| The conditions changed | 24 of 24 | 24 of 24 |
| A failure with a runbook | 28 of 32 | 26 of 32 |

| Mean per plan | Without the line | With the line |
|---|---|---|
| Tool calls | 7.0 | 7.8 |
| New tokens | 26.5k | 26.1k |
| Cached tokens | 100k | 98k |
| Written tokens | 2.6k | 2.7k |

## Failed attempts

- **The first two rounds**, for the reason above. An earlier run with the instructions in the system prompt had already shown no difference between the versions. We should have trusted it more.
- **An automatic list** of matching pages for each request, and **harder requests with a hidden side effect**. Both tests in a private repository had the same fault, so they prove nothing. We haven't repeated them.
