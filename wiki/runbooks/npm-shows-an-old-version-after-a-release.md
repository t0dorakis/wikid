---
title: "npm shows an old version after a release"
type: runbook
created: 2026-12-25
updated: 2026-12-25
status: active
relations:
  supersedes: []
  related:
    - "decisions/2026-12-25-ci-publishes-and-a-person-approves"
---
# npm shows an old version after a release

## Symptom

A release exists on GitHub, but `npm view @t0dorakis/wikid version` prints an older version.

## Diagnosis

Look at the newest run of the workflow `release`:

```sh
gh run list --repo t0dorakis/wikid --workflow release.yml --limit 1
```

- The run still works: a Mac runner can have a long queue. Wait.
- The run succeeded: npm holds the packages back until a maintainer approves them.
- The run failed in the job `npm`: npm doesn't trust the workflow, or somebody renamed `release.yml` or the environment `npm`.
- There is no release yet: the release pull request waits for "Approve workflows to run".

## Fix

- Waiting packages: a maintainer opens "Staged Packages" on npmjs.com and approves all five with a second factor, `@t0dorakis/wikid` last.
- Missing trust: compare the settings of each package with the output of `npm trust list <package>`. It must name `release.yml`, `t0dorakis/wikid` and the environment `npm`. Then run the failed job again.

Never publish by hand.

## Evidence

All five packages show the new version, and a fresh install runs it:

```sh
for p in "" -darwin-arm64 -linux-arm64 -linux-x64 -win32-x64; do npm view "@t0dorakis/wikid$p" version; done
npx --yes @t0dorakis/wikid@latest --version
```
