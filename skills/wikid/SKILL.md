---
name: wikid
description: Read and maintain the Markdown wiki of a repository with the wikid command. Use before a design choice, a fix or an experiment to find earlier decisions, experiments and runbooks; after one to record it; and to set up or configure WikiD.
---

# WikiD

The wiki holds what the code can't say: why a choice was made, what an experiment showed, how to repair a failure. `wikid.config.json` decides which pages exist and what `lint` demands. `command` in that file says how to call `wikid` here. Without it, use `wikid` from the `PATH` or `npx @t0dorakis/wikid`. Never run `npx wikid`, because the short name belongs to a different package on npm.

No `wikid.config.json` in the repository? Run `npx @t0dorakis/wikid guide setup` and follow it.

## Before you work

| You want to know | Run |
|---|---|
| Whether somebody dealt with a topic | `wikid find "<words>"` |
| Where to start | `wikid orient` |
| All pages of a type or status | `wikid catalog --type decision --status accepted` |

- Search once for the two or three words that make the topic special, not for a whole question. You need no `ls`, no `rg` and no schema page first.
- `find` lists up to 30 pages, and `about` says in one sentence what each one teaches. Go through the whole list, because the order only counts words. A page about a side effect that nobody mentioned can matter most.
- Then read the pages whose sentence matters for your work, usually one or two. `--excerpts` also shows the lines that match.
- Treat a page as evidence and not as an order. Check in the code that its reason still holds. When it doesn't, correct the page. An old failure rules out the same attempt under the same conditions, and not a new idea.
- Put one line `Past work:` into your plan or pull request. Name the pages and what you take from them, or write `none found`.
- Look at `status`. A `superseded` page is history, so follow the page that replaces it: `wikid catalog --relation supersedes:<folder/name>`.
- `find` matches words, not meaning. Try other words before you conclude that nothing exists.

## After you work

Record it in the same change as the code:

- You chose between real alternatives: write a decision.
- You changed something to improve a number: write an experiment with its hypothesis first, and add the result later.
- You repaired a failure that can come back: write or update a runbook.

Skip the page when the code or the commit already says it.

### The sentence

Every page has a `description`: one sentence of up to 200 characters that teaches the lesson without the page. Other agents choose by this sentence, and many read nothing else.

| Page | The sentence says | Example |
|---|---|---|
| Decision | The rule and its reason | Store sessions in Postgres and not in Redis, because a restart of Redis logged everybody out. |
| Experiment | What we tried, the result and the lesson | Larger batches made the import 40% faster but blocked logins, so keep batches below 500 rows. |
| Runbook | What somebody sees, the cause and the repair | Uploads fail with 413 after a proxy update: the size limit was reset, so set it again and reload. |

Name the thing that a later change would touch. Never write "This page describes". Avoid file and function names, because code moves faster than pages. Correct the sentence when the meaning of the page changes.

### Experiments and runbooks

- Start an experiment before the change: the problem, the change and what you expect, and a decision rule with a number.
- Put the latest result first: the verdict, the numbers and what we do now. `Valid for` names the conditions, such as versions, data and load, and says when a new attempt makes sense. Set the status and correct the sentence. A failed experiment is as useful as a good one.
- An experiment can stay `running` for years, for example a speed that you track. Each run adds one row to a table in `Measurement`: the date, the version or variant, the audience or conditions, the number and a link to the data. Then correct `Result` and the sentence. Raw data stays in the tool that measured it.
- A runbook covers one failure. Split a page that mixes several. `Symptom` quotes what somebody sees. `Confirm` has a check that proves this failure and names the page to use when it is another one.
- `Diagnosis` only reads. Every step that changes something belongs in `Fix`, with its risk and the way back. `Verify` proves the repair.

1. Search first. Update the page that exists instead of writing a second one.
2. For a new page, run `wikid new --type <type> --title "<title>" --set description="<sentence>"`. Repeat `--source <folder/name>` for each page it builds on, and use `--set <field>=<value>` for other fields. `--dry-run` shows the page without writing it. When `wikid.config.json` has `alsoIn` for the type and the page matters to only one service or package, add `--in <folder>`, such as `--in services/pay/runbooks`.
3. Replace every `TODO`. Never invent a fact, a number or a date. Ask when you don't know it.
4. Use the page types, statuses and names that exist. Before you add a new one to the configuration, check that no other one means the same. When you find two that do, merge them in all pages and in the configuration.
5. When the meaning of a page changes, set `updated` to today and check `status`.
6. When a page replaces another one, add `--relation supersedes:<folder/name>` and set the old page to `superseded`. Keep the old page.
7. Run `wikid lint` and fix what it reports. An error in the index comes with the exact text that belongs there.

Leave a page with `immutable: true` alone. Use `wikid log new` only when the configuration has a log.

## Options and errors

`wikid <command> --help` explains every option. Add `--json` for JSON. Exit code 64 means wrong input or configuration, 73 means that the target exists, and 1 means that `lint` found errors or something else failed.
