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

- A result points to a file and its lines. Read there next, before you rely on it. You need no `ls`, no `rg` and no schema page first.
- Search for the two or three words that make the topic special, not for a whole question.
- Look at `status`. A `superseded` page is history, so follow the page that replaces it: `wikid catalog --relation supersedes:<folder/name>`.
- `find` matches words, not meaning. Try other words before you conclude that nothing exists.

## After you work

Record it in the same change as the code:

- You chose between real alternatives: write a decision.
- You changed something to improve a number: write an experiment with its hypothesis first, and add the result later.
- You repaired a failure that can come back: write or update a runbook.

Skip the page when the code or the commit already says it.

1. Search first. Update the page that exists instead of writing a second one.
2. For a new page, run `wikid new --type <type> --title "<title>"`. Repeat `--source <folder/name>` for each page it builds on, and use `--set <field>=<value>` for other fields. `--dry-run` shows the page without writing it.
3. Replace every `TODO`. Never invent a fact, a number or a date. Ask when you don't know it.
4. Use the page types, statuses and names that exist. Before you add a new one to the configuration, check that no other one means the same. When you find two that do, merge them in all pages and in the configuration.
5. When the meaning of a page changes, set `updated` to today and check `status`.
6. When a page replaces another one, add `--relation supersedes:<folder/name>` and set the old page to `superseded`. Keep the old page.
7. Run `wikid lint` and fix what it reports. An error in the index comes with the exact text that belongs there.

Leave a page with `immutable: true` alone. Use `wikid log new` only when the configuration has a log.

## Options and errors

`wikid <command> --help` explains every option. Add `--json` for JSON. Exit code 64 means wrong input or configuration, 73 means that the target exists, and 1 means that `lint` found errors or something else failed.
