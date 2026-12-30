---
title: "Develop"
type: doc
description: "How to check, test and release WikiD: the tests are bounded proofs, planted mistakes show their gaps, and commit subjects decide the version."
created: 2026-12-29
updated: 2026-12-29
---
# Develop

Read [AGENTS.md](../AGENTS.md) for the rules of this repository.

```sh
git config core.hooksPath .githooks # once: check every commit and push
tools/check.sh                      # types, lint rules and our own wiki
blood test
node tools/mutate.mjs find
```

The tests are bounded proofs. Each one checks a rule for every case of a finite space, for example all command sequences up to a fixed length. `tools/mutate.mjs` plants mistakes in a module, one at a time, and shows which ones the tests miss.

`tools/gen-unicode.mjs` writes `src/unicode_tables.blood`.

## Release

1. Every change on `main` updates a pull request with the next version and its changelog. The commit subjects decide the version: `fix:` raises the last number and `feat:` raises the middle one.
2. Choose "Approve workflows to run" in that pull request, and merge it when the checks pass. GitHub tests and builds every program, installs the packages on macOS, Linux and Windows, and hands them to npm.
3. Approve the packages under "Staged Packages" on npmjs.com. Users can install the version after that.
