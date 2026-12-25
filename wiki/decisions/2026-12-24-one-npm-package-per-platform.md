---
title: "One npm package per platform"
type: decision
description: "Ship one npm package per platform as optional dependencies and never an install script, because pnpm fails an install that has one."
created: 2026-12-24
updated: 2026-12-24
status: accepted
relations:
  supersedes: []
  related:
    - "decisions/2026-12-25-ci-publishes-and-a-person-approves"
---
# One npm package per platform

## Context

WikiD is a program for one system and one processor. Users should install it with npm and fetch only the program that they need. An install script could download it, but pnpm fails an install that has one.

## Decision

A small main package lists one package per platform as an optional dependency. Each of those names its `os` and `cpu`, so the package manager picks the right one. Oxc and esbuild publish the same way. No package has an install script.

## Consequences

- An install fetches about 1.2 MB.
- The npm command starts through Node, which adds 10 to 100 ms to each call. The program itself doesn't need Node.
- A release publishes five packages with the same version.
