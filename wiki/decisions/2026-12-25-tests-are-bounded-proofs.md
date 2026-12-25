---
title: "Tests are bounded proofs"
type: decision
description: "Test a rule for every case of a small space and plant mistakes to test the tests, because an example can repeat the mistake of the code."
created: 2026-12-25
updated: 2026-12-25
status: accepted
relations:
  supersedes: []
  related: []
---
# Tests are bounded proofs

## Context

Example tests show that some inputs work. Agents write most of the code here, and they can write a test that repeats the mistake of the code.

## Decision

Each test states a rule and checks it for every case of a finite space, such as all texts of up to six characters from a small alphabet. `tools/mutate.mjs` tests the tests: it plants one mistake at a time and prints those that no test notices.

## Consequences

- A proof covers its space and nothing beyond it, so the choice of the alphabet matters.
- A change to a module needs a mutation run for that module.
- A planted mistake that no test notices is a gap, or it shows code that makes no difference.
