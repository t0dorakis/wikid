# Wiki Schema

This wiki holds what the code of WikiD can't say. `wikid lint` checks the form of a page, and this page explains its meaning. Everybody can read this repository, so leave out private names, paths and machines.

## decision

A choice between real alternatives that somebody could want to undo later. Write what we chose, why, and what it costs. Instructions for daily work belong in `AGENTS.md`.

## experiment

A change that should improve one of the three numbers in [GOALS.md](../GOALS.md). Name it in `goal`. Write the hypothesis and the decision rule before you measure. Add the result to the same page, also when the idea failed.

## runbook

A failure that can come back, starting from what somebody sees. It ends with a check that proves the repair.

## doc

Instructions for people who use or build WikiD. These pages stand in [docs/](../docs) and not in the wiki. Its sentence says what a reader can do or must know, so that `find` shows it beside the decisions.
