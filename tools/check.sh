#!/bin/sh
# Checks types, ownership, lint rules and our own wiki in a few seconds.
set -eu
cd "$(dirname "$0")/.."
blood check
node tools/strict-lint.mjs
# Uses the program from this folder, so WikiD always checks its own wiki with its newest rules.
report=$(blood run . -- lint) || { echo "$report" >&2; exit 1; }
