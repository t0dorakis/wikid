---
title: "One sentence per page carries old lessons into new work"
type: experiment
description: "A list of 30 pages with one lesson each brought old knowledge into more plans than excerpts did; file links and topics added nothing we could prove."
created: 2026-12-25
updated: 2026-12-25
status: running
ends: 2027-01-31
relations:
  supersedes: []
  related:
    - "experiments/2026-12-25-agents-find-an-answer-faster-with-wikid"
---
# One sentence per page carries old lessons into new work

State: a list of 30 pages with one sentence each is the best version so far. Its lead over one sentence in the agent instructions can still be chance. Links to code files, topics from a glossary and other names for a term brought nothing that we could prove.

## Result

- Reading decides. Plans were right in 84 % of the runs in which the agent had read the lesson, and in 49 % of the runs in which the page never appeared. Part of that gap comes from the tasks themselves.
- Don't connect pages with file paths. Paths die within months, and one busy file was ruled by 67 pages.
- Links that already exist between pages rarely lead to the right one: they added 1 of 40 tasks to a plain search.
- Words from a glossary, added to the text of a page, don't improve the word search. Neither do its description or typical situations.
- A note such as "107 commits changed this code after the page" appears on nearly every page in a fast repository. It warns about nothing.
- An instruction to search "with each file" made agents search almost five times per task. Ask for one search.
- Requests sometimes demand the known mistake. Agents then followed the request although they had read the lesson.

## Valid for

Plans by Astra 6.3 in repositories with hundreds of pages, where the request uses other words than the page. A small wiki needs no list, because an agent can read all of it.

## Problem

An agent that works on a feature should learn from earlier decisions, experiments and runbooks, also when the request doesn't mention them. It should do so without reading much, and an outdated page must not mislead it.

The tasks come from two public repositories, `desplega-ai/agent-swarm` and `HHS/simpler-grants-gov`. Each task is a feature request whose plan goes wrong without one lesson from one old page. The request never hints at that page.

- 41 harder tasks: the request uses other words than the page and is about another feature.
- 28 outdated pages: the page contradicts the current code, and trusting it leads to a mistake.

Astra 6.3 wrote the plans. Claude Sonnet judged them against the lesson and didn't know the version. In 25 of the 41 harder tasks, the code or a comment teaches the lesson as well.

## Change

1. **Files:** a page lists the code files that it rules, and `find --file` shows at most three of these pages.
2. **Sentences:** `find` lists 30 pages with one sentence each instead of 8 pages with excerpts. The sentence states the lesson.
3. **Topics:** the same list, and the agent first picks topics from a closed glossary of about 60 topics.

A model wrote the sentences, files and topics for all 913 pages without knowing the tasks.

**What we expected:** A word search can't connect a request with a page that uses other words. An agent can, when it sees enough pages in few words.

## Decision rule

More plans respect the lesson than with one sentence in the agent instructions that names the folders. We didn't fix a number before the first round. That is a weakness of this experiment, so the next step below has one.

## Measurement

Harder tasks, plans that respect the lesson:

| Version | Rounds | Respects the lesson | Makes the known mistake | Text read |
|---|---|---|---|---|
| No hint | 1 | 25 of 41 | 8 | 33k tokens |
| One sentence in the instructions | 1 to 4 | 98 of 164 | 36 | 46k |
| `find` as in 0.1 | 1 and 2 | 46 of 82 | 17 | 46k |
| Files | 1 and 2 | 55 of 82 | 13 | 66k |
| Sentences | 3 and 4 | 56 of 82 | 12 | 54k |
| Topics | 3 and 4 | 53 of 82 | 10 | 56k |

In rounds 3 and 4, the version with sentences was better than the instructions on 10 tasks and worse on 3 (p = 0.09). The version with files changed its instructions between its two rounds.

Outdated pages: no version followed one in more than 1 of 28 plans. In these tasks the current code shows the truth. Pages that the code can't disprove are untested.

Finding the right page without a full agent run, 64 tasks:

| Way | Right page |
|---|---|
| Word search, first 5 | 16 |
| Word search, 40 pages with one sentence, a model picks 3 | 27 |
| Topics, 40 pages with one sentence, a model picks 3 | 26 |
| Both | 28 |

How many code files of an earlier day still exist at the same path:

| | 90 days | 180 days |
|---|---|---|
| `agent-swarm` | 92 % | 65 % |
| `HHS/simpler-grants-gov` | 85 % | 82 % |

### Built into the program, planned by Claude Sonnet

The limit for Astra was reached, so Claude Sonnet 5.6 wrote these plans. The numbers can't be added to the rounds above. One round, 50 harder tasks in three public repositories (`agent-swarm`, `simpler-grants-gov` and the GitLab runbooks):

| Version | Respects the lesson | Makes the known mistake | New tokens | Cached tokens | Written tokens |
|---|---|---|---|---|---|
| One sentence in the instructions | 38 of 50 | 8 | 37.6k | 142k | 3.7k |
| `find` with 8 pages and excerpts | 34 of 50 | 10 | 37.5k | 133k | 3.5k |
| `find` with 30 sentences | 36 of 50 | 7 | 44.4k | 190k | 4.1k |

The tokens are the mean per task. The list of sentences brought no difference that we could prove (6 tasks better and 4 worse than excerpts, p = 0.75), and it cost 18 % more new and 43 % more cached tokens. The decision rule doesn't hold in this round. Lists of 15 pages with several searches gave 29 of 41 in the first two repositories, the same as 30 pages. The usage limit ended that run before the third one.

## Next step

Build the sentences into `find` and repeat the harder tasks with the released program, three rounds, with a third repository. Keep the change when at least 8 percentage points more plans respect the lesson than with one sentence in the instructions, and agents read at most 20 % more.
