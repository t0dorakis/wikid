---
title: "Agents read the guide from the program"
type: decision
description: "The program prints its own guide and init never edits agent instructions, because skills get missed and repositories link those files in too many ways."
created: 2026-12-25
updated: 2026-12-25
status: accepted
relations:
  supersedes: []
  related:
    - "decisions/2026-12-25-every-opinion-stands-in-the-configuration"
---
# Agents read the guide from the program

## Context

Agents only use the wiki when something tells them to. A skill from `npx skills add` is one more installation, it can differ from the installed version, and an agent can miss it. [Vercel measured](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) that agents never opened a skill in 56% of its cases. A line in `AGENTS.md` changed that.

Blood prints its guide with `blood guide`, and `blood new` writes a short `AGENTS.md` that points to it. Effect ships `AGENTS.md` and its examples inside the npm package. Next.js keeps a marked block in `AGENTS.md`.

## Decision

- `wikid guide` prints how to use the wiki, and `wikid guide setup` prints how to set it up. The text is part of the program, so it always matches the version.
- The agent that sets up the wiki writes a short section into the instructions that agents always load. The setup guide gives it the text and the rules.
- `init` never touches these files. We built a version that found `AGENTS.md` and `CLAUDE.md` and kept a marked block in them. Repositories link, import and split these files in too many ways for a fixed rule, and an agent sees what is there.
- The npm package contains the skill for repositories that manage their skills.

## Consequences

- Nobody has to install a skill.
- `skills/wikid` is the source of the guide. `tools/gen-guide.mjs` copies it into the program, and a test compares both.
- A change of the page types can leave the section in `AGENTS.md` outdated. The section stays short for that reason.
