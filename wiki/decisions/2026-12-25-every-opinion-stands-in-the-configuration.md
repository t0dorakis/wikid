---
title: "Every opinion stands in the configuration"
type: decision
description: "Put every rule about pages into the configuration and not into the program, because fixed fields and types locked other repositories out."
created: 2026-12-25
updated: 2026-12-25
status: accepted
relations:
  supersedes: []
  related: []
---
# Every opinion stands in the configuration

## Context

Version 0.1.0 had fixed rules: seven header fields, five kinds of relations, and folders for threads and visualizations. A repository that wanted something else couldn't use `lint`.

## Decision

The program has no fixed page types, header fields or relations. `wikid.config.json` lists them, and a part that is left out is off. `wikid init` writes our opinion into that file, where everybody can see and change it: decisions, experiments and runbooks, each with its own status words. Only the levels of the checks in `lint` have defaults in the program.

Some names keep a meaning. `new` fills in `title`, `type`, `created` and `updated`. `find` and `catalog` show `status` and `sources`. `lint` knows `supersedes`, the status `superseded` and `immutable: true`.

## Consequences

- The configuration of 0.1.0 doesn't work any more.
- `schema.json` describes every option, and a test compares it with the program.
- A new rule needs an option, unless a page would be broken without it.
