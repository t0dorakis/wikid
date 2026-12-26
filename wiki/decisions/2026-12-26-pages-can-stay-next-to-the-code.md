---
title: "Pages can stay next to the code"
type: decision
description: "A page type can name folders outside the wiki with alsoIn, because large repositories keep the knowledge about one service next to that service."
created: 2026-12-26
updated: 2026-12-26
status: accepted
relations:
  supersedes: []
  related:
    - decisions/2026-12-25-every-opinion-stands-in-the-configuration
    - decisions/2026-12-24-search-reads-every-file-fresh
---
# Pages can stay next to the code

## Context

A page type had one folder below the wiki. A repository with many services often keeps specs, runbooks and experiments with the service they are about. To use WikiD, its people had to move those pages or search without them.

## Decision

A page type can list more folders in `alsoIn`, from the root of the repository. `*` stands for the name of one folder, as in `services/*/runbooks`. Every command treats a page there like one in the wiki. `new` writes into the wiki unless `--in` names another folder.

We rejected these ways:

- **A pattern in `folder`.** `folder` counts from the wiki, and `new` needs exactly one answer to where a page goes.
- **`**` for any depth.** WikiD would walk through the whole repository on every search, with dependencies and build output.
- **Moving the pages.** People look for a runbook next to its service, and old links would break.

## Consequences

- The full path without `.md` names such a page, because two services can use the same file name. `duplicateNames` only looks at the wiki.
- The index lists only folders of the wiki.
- A `README.md` in such a folder is no page, because it usually explains the folder.
- The wiki still needs a folder of its own for each type.
- `find` keeps its speed in a repository without `alsoIn`: a median of 49.7 ms before and 50.0 ms after, with about 1,000 pages. In a private repository with 284 pages, `find` took 6.7 ms with the pages in their folders and 6.1 ms with all of them in one wiki. Each number is the median of 65 runs in alternating order on 26 December 2026.
