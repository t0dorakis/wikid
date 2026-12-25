---
title: "Agents find an answer faster with WikiD than without"
type: experiment
created: 2026-12-25
updated: 2026-12-25
status: running
relations:
  supersedes: []
  related:
    - "experiments/2026-12-25-a-section-in-the-agent-instructions-makes-agents-search"
---
# Agents find an answer faster with WikiD than without

This page is the log of a hill climb. It stays `running` until the decision rule holds or two attempts in a row bring nothing. Every attempt gets a row, also when it failed.

## Problem

WikiD should help agents to find earlier decisions. In the first comparison it didn't make them faster than plain text search in the original folders.

## Evidence

The repository `desplega-ai/agent-swarm` has 626 Markdown documents. Astra 6.3 moved them into a wiki by itself. Then it answered 26 questions twice in each version. Claude Sonnet compared the answers with a reference and didn't know the version.

| 52 answers each | Original | Original with one sentence that names the folders | WikiD |
|---|---|---|---|
| Correct | 44 | 44 | 46 |
| Partly correct | 3 | 6 | 5 |
| Wrong | 5 | 2 | 1 |
| Median time | 11.8 s | 10.6 s | 12.1 s |
| Calls per answer | 2.7 | 2.6 | 3.1 |

What the agents did in the 52 answers with WikiD:

- All 52 started with `wikid find`.
- 44 used `rg` or `grep` as well.
- 43 opened or listed `SCHEMA.md`. The instructions in that repository told them to follow it.
- The first call returned about 6,900 characters.

The agents typed 35 different searches. The page that proves the answer came first in 10 of them, in the first three in 25, and in the first eight in 30. The mean reciprocal rank (MRR) is 0.510.

## Intervention

One change at a time, in this order:

1. Take the schema page out of the instructions for searching.
2. Improve the ranking for the searches that agents really type.
3. Show enough of the page in the result that the agent needs no second search.
4. Merge status words during the migration, so that filters help.

## Hypothesis

Agents lose the time after the search. They open the schema page, they repeat the search with `rg`, and they read a second page because the first result wasn't the right one. Without these steps, WikiD needs fewer calls than plain text search.

## Expected outcome

The rule for the end result, on at least two of three repositories:

- The median time is at least 10 % lower than in the original with one sentence.
- WikiD has no more wrong answers than that version.

The rule for one attempt: keep it when its number improves and nothing else gets worse. Otherwise take it back.

## Measurement

| Attempt | Change | Result | Decision |
|---|---|---|---|
| 0 | Starting point | 12.1 s, 3.1 calls, 1 of 52 wrong, MRR 0.510 | Baseline |
| 1 | The setup guide says that agents need no schema page before a search | Agents that opened the schema page: 0 of 82 instead of 43 of 52 | Kept |
| 2 | Seven other weights for the ranking: fields, page length, all words matched, word beginnings | MRR from 0.467 to 0.541. The best one puts two more of 35 pages first. | Not kept. The gain is as small as chance. Repeat it with the searches from the other two repositories. |
| 3 | Only letters and digits form a word. Before, signs such as the backtick belonged to it. | MRR from 0.510 to 0.546, no search without its page. For 80 code names, `find` lists 455 of 455 pages instead of 232. Same speed. | Kept |

State after attempts 1 and 3, with a new migration of all three repositories. Median time of three rounds, without stuck runs:

| Repository | Original | Original with one sentence | WikiD |
|---|---|---|---|
| GitLab runbooks, 1,005 documents | - | 10.2 s | 9.1 s |
| `HHS/simpler-grants-gov`, 287 documents | 9.5 s | 8.8 s | 8.6 s |
| `agent-swarm`, 626 documents | 11.7 s | 10.1 s | 10.3 s |

The original of GitLab already names the folder in its instructions. The rule for the end result isn't met: no difference to the version with one sentence is larger than chance.

Open: the answers of round 3 and most of round 2 have no verdict yet, because the judge stopped. In round 1, WikiD had 20 of 26 fully correct answers on `agent-swarm`, and the original had 24. Find out whether that is chance.

Rules for a fair measurement:

- Ranking is tuned only on `agent-swarm`. The other two repositories check it: `HHS/simpler-grants-gov` with 287 documents, and the runbooks of GitLab with 1,005 documents.
- The versions run mixed and at the same time, so that a slow minute hits all of them.
- Times count only when no migration runs beside them.

## Learnings

- One sentence in the agent instructions is a strong opponent. Compare with that, and not only with a repository without any hint.
- A search for `mintToken` missed every page that writes the name only in backticks. The rule came from the default of MiniSearch, which splits at punctuation and not at symbols. Our tests compared WikiD with that rule, so they proved the mistake right. A search that a real agent typed showed it.
- Astra sometimes repeats a piece of a command without end. Stop such a run, repeat it and count it separately. Otherwise it looks like a wrong answer.
- WikiD reads `.md` files only. The runbooks of `ministryofjustice/modernisation-platform` are `.html.md.erb` templates, so that repository dropped out of the test. Many documentation sites use such endings.
- Astra copied 28 status words for plans instead of merging them. The setup guide now has a step for that.
