---
title: "CI publishes and a person approves"
type: decision
description: "Only CI hands packages to npm and a person approves them there, because a stolen token or a laptop build could publish anything."
created: 2026-12-25
updated: 2026-12-25
status: accepted
relations:
  supersedes: []
  related:
    - "decisions/2026-12-24-one-npm-package-per-platform"
    - "runbooks/npm-shows-an-old-version-after-a-release"
---
# CI publishes and a person approves

## Context

A stolen npm token can publish anything, and a build on a laptop can hold changes that nobody reviewed.

## Decision

Only the workflow `release.yml` on `main` can hand packages to npm, through npm's trusted publishing. The repository holds no npm token. npm keeps the packages back until a maintainer approves them with a second factor. release-please decides the version from the commit subjects.

## Consequences

- Nobody publishes by hand.
- A release needs two actions of a person: merging the release pull request and approving the packages.
- Commit subjects must be Conventional Commits.
