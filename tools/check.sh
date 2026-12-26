#!/bin/sh
# Checks types, ownership, lint rules and our own wiki in a few seconds. A warning of Blood counts
# as a failure.
set -eu
cd "$(dirname "$0")/.."
blood check
# With a warning, lint fails. The next lines report it.
findings=$(blood --json lint 2>/dev/null) || true
case "$findings" in
  *'"warnings":0,'* | *'"warnings": 0,'*) ;;
  *) blood lint >&2; echo "blood lint has warnings" >&2; exit 1 ;;
esac
# Uses the program from this folder, so WikiD always checks its own wiki with its newest rules.
report=$(blood run . -- lint) || { echo "$report" >&2; exit 1; }
