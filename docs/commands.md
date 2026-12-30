---
title: "Commands"
type: doc
description: "All commands with an example, the exit codes, and what a search finds and does not find: whole words and word beginnings, but no meaning and no typing errors."
created: 2026-12-29
updated: 2026-12-29
---
# Commands

| Command | What it does |
|---|---|
| `wikid find "cache rules"` | Lists the best pages with one sentence about each |
| `wikid read wiki/runbooks/deploy-fails.md` | Reads part of one file |
| `wikid orient` | Shows key documents, new pages and recent artifacts |
| `wikid catalog --type decision` | Lists pages by type, status, source or relation |
| `wikid lint` | Checks pages, links, the event log and the index |
| `wikid new --type runbook --title "Deploy fails" --set description="..."` | Creates a page that passes `lint` |
| `wikid new --type runbook --in services/pay/runbooks --title "..."` | Creates it next to the code instead of in the wiki |
| `wikid log new --kind research --summary "Tested X"` | Records an event |
| `wikid log list` | Lists events, newest first |
| `wikid init` | Starts a wiki, or adds its missing files |
| `wikid guide` | Explains to an agent how to use the wiki |
| `wikid guide setup` | Explains to an agent how to set it up |

Add `--json` for JSON. Add `--help` to any command for its options.

Exit codes: 0 is success, 64 is bad input or a bad configuration, 73 means that the target exists, and 1 is a failed `lint` or any other error.

## How search works

`find` splits your query into words and ranks every page that holds at least one of them. Pages that hold more of your words tend to rank higher. A word of three or more letters also matches longer words that start with it, so `deploy` finds `deployment`. An exact title or file name always comes first.

Each result shows the `description` of the page. A page without one shows its first paragraph or its title. Add `--excerpts` to see the lines that match.

`find` also covers the folders in `artifacts`. A picture or another binary file is found through a text file with the same name, or through a manifest that names it.

WikiD doesn't stem words, correct typing errors or search by meaning.
