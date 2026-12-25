---
title: "A Past work line makes agents search"
type: experiment
description: "When a plan must name its past work, 79 of 80 runs searched the wiki instead of 38; more plans used the old lesson, but that gain can still be chance."
created: 2026-12-25
updated: 2026-12-25
status: validated
goal: knowledge
relations:
  supersedes: []
  related:
    - "experiments/2026-12-25-a-section-in-the-agent-instructions-makes-agents-search"
    - "experiments/2026-12-25-one-sentence-per-page-carries-old-lessons-into-new-work"
---
# A Past work line makes agents search

## Result

We keep the line `Past work:` in the setup guide.

- **Searching is proven.** With the line, 79 of 80 runs searched the wiki. Without it, 38 of 80 did.
- **Better plans are likely and not proven.** With the line, 73 of 80 plans used the old lesson, and 66 of 80 without it. Eight requests got better and two got worse (p = 0.11).
- **Agents stay free.** When the conditions had changed, 23 of 24 plans made a new attempt and knew the old result. Without the line, 20 of 24 did.
- **It costs 8% more new tokens** per plan, and 15% more cached ones. The number of tool calls stayed the same.
- **The way of delivery matters.** We first put the same text into the system prompt. Then all 160 runs searched, and both versions were equal, with 75 and 74 good plans of 80. A test in the system prompt hides the problem that real projects have.

## Valid for

Claude Sonnet 5.6, plans of at most 250 words, instructions in the project file, and wikis with 287 and 1,005 pages. The requests are about the same topic as the page. Requests with a hidden side effect are harder, and this test doesn't cover them. Test again with another model.

## Problem

A lesson can't help when nobody looks for it. The setup guide told agents to run `find` once before a change, and half of them didn't.

## Change

The section in the agent instructions got two new rules:

1. Treat a page as evidence and not as an order. An old failure rules out the same attempt under the same conditions, and not a new idea.
2. Put one line `Past work:` into the plan or pull request. Name the pages and what you take from them, or write `none found`.

**What we expected:** Agents skip an instruction that leaves no trace. A line that everybody can see makes them do the search.

## Decision rule

Keep the rules when more runs search and no fewer plans use the old lesson. We fixed no number before the first run. That is a weakness of this experiment, and `GOALS.md` now asks for one.

## Measurement

40 requests come from 12 decisions and 4 runbooks of `HHS/simpler-grants-gov` and from 12 GitLab runbooks. A model wrote them from the pages, and they never mention the wiki. Each request ran twice per version. Another model judged the plans without knowing the version, and the words `Past work:` were replaced before.

Plans that use the old lesson, and runs that searched:

| Request | Good plans, old text | Good plans, new text | Searched, old text | Searched, new text |
|---|---|---|---|---|
| Would repeat an old attempt | 20 of 24 | 22 of 24 | 18 of 24 | 24 of 24 |
| The conditions changed | 20 of 24 | 23 of 24 | 15 of 24 | 24 of 24 |
| A failure with a runbook | 26 of 32 | 28 of 32 | 5 of 32 | 31 of 32 |

| Mean per plan | Old text | New text |
|---|---|---|
| Tool calls | 8.1 | 7.9 |
| New tokens | 23.8k | 25.7k |
| Cached tokens | 83.7k | 96.1k |
| Written tokens | 2.7k | 2.7k |

With the old text, 35 of 38 plans were good after a search, and 31 of 42 without one. Agents without a search often found the page with `grep`.

What to watch:

- The judge makes mistakes. It said that one plan with the new text refused a new attempt, but the plan made it. We left the score as it was.
- A judge may favor a plan that names its sources.
- Every request had a fitting page. We don't know yet what the search costs when the wiki holds nothing on the topic.

## Failed attempts

- **An automatic list.** We added up to eight matching pages to each request, as a hook could do. In a private repository, 28 of 36 plans were good with the list and the rule, and 31 of 36 with the rule alone. WikiD doesn't get such a list.
- **Hidden side effects.** In 26 harder requests there, the line made every run search, but 12 plans were good with it and 12 without it. The words of these requests don't lead to the page.
