#!/bin/sh
# Checks types, ownership and lint rules in less than a second. A warning counts as a failure.
set -eu
cd "$(dirname "$0")/.."
blood check
findings=$(blood --json lint 2>/dev/null)
case "$findings" in
  *'"warnings":0,'* | *'"warnings": 0,'*) ;;
  *) blood lint >&2; echo "blood lint has warnings" >&2; exit 1 ;;
esac
