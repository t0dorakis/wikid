---
title: "The README is only the front door"
type: decision
description: "Keep the README short and move details to docs/, which find and lint cover through alsoIn, because it had grown to 1,900 words and hid what WikiD is for."
created: 2026-12-29
updated: 2026-12-30
status: accepted
relations:
  supersedes: []
  related:
    - decisions/2026-12-26-pages-can-stay-next-to-the-code
    - decisions/2026-12-25-agents-read-the-guide-from-the-program
---
# The README is only the front door

## Context

The README held the idea, the whole configuration, all commands, the benchmark and the release steps in 1,900 words. A visitor had to scroll through options to learn why WikiD exists. It also called WikiD a memory for coding agents, like many other tools that work very differently.

## Decision

The README says what WikiD is, how to set it up and how fast it is. It then points to one place per question, for people and for agents.

- WikiD is "the lab notebook for agents". Experiments come first, because they are the pages that other tools for agent memory rarely have.
- The promise is "every experiment starts where the last one ended": recursive self-improvement through written results. The README explains the loop and proves it with a mistake from our own notebook. It never says that agents get better by a number, because we haven't measured that.
- The film and the red lettering show the same idea. The film is an attachment of pull request 19, because GitHub plays only uploaded videos inside a README. Its page for files in the repository refused an MP4 of 6.2 MB and one of 4.1 MB. A new film needs a new upload on the website, since `gh` can't do it.
- Details for people stand in `docs/`. Agents get theirs from `wikid guide`, which always fits the installed version.
- `docs/` is a page type with `alsoIn`, so its pages have a sentence, `find` lists them and `lint` checks them.
- The speed stays on the front page with its main conditions, and links to the full table.

We rejected these ways:

- **Listing the files in `documents`.** They would need no sentence, and `find` would show only their title.
- **Moving them into `wiki/`.** The wiki holds what we learned. People look for instructions in `docs/`.
- **A website.** It would be one more thing to build and to keep in step.

## Consequences

- A new option needs a line in `docs/configuration.md` and not in the README.
- The index links to a folder in the wiki for every page type, also when all pages stand elsewhere. `wiki/docs/_README.md` keeps that link alive and points to `docs/`.
- GitHub shows the header of these pages as a table above the text.
- The npm page shows only the README, so its links lead to GitHub.
