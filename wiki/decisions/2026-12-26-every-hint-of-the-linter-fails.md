---
title: "Every hint of the linter fails"
type: decision
description: "tools/strict-lint.mjs turns Blood's hints, dead code, plain comments and a complexity above 20 into errors, because blood lint alone fails only on warnings."
created: 2026-12-26
updated: 2026-12-26
status: accepted
relations:
  supersedes: []
  related:
    - "decisions/2026-12-25-tests-are-bounded-proofs"
---
# Every hint of the linter fails

## Context

Agents write most of this code. A hint that doesn't fail is a hint that nobody reads. `blood lint` has more than 50 active rules, and most of them only give advice. It fails only on warnings.

## Decision

`tools/check.sh` runs `tools/strict-lint.mjs`. For our own code, these findings fail:

- every warning and every advice of `blood lint`, with the optional naming rules (`lexicon`) turned on
- code without a caller, and code that only tests use
- a function with a complexity above 20
- an exception in `blood-lint.json`
- a plain `//` comment in `src`

We keep `///` above a declaration. `blood map --docs` lists it beside the signature, so an agent learns what a function does without opening the file. The help texts of the commands come from it too. Blood refuses `///` inside a function. The one plain comment left is `x-release-please-version`, because the release needs it.

Advice about the libraries doesn't count, because we can't repair it here.

## Consequences

- The check needs 1.5 seconds more and Node, also in the container that builds the Linux programs.
- The two reports run one after the other. Blood stops a command when another one starts in the same folder.
- A new version of Blood can bring new rules, and then the update has to repair the findings.
- We don't use the "smells" of `blood map`. They are rankings, so the list is never empty.
- Blood 0.0.28 has no formatter and no own lint rules for a project. Its map treats our namespaces as one module, so it can't find cycles between them.
