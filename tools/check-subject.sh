#!/bin/sh
# Checks a commit subject or a pull request title: tools/check-subject.sh "fix: read empty pages"
set -eu
types='build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test'
if ! printf '%s\n' "$1" | grep -Eq "^($types)(\([a-z0-9./-]+\))?!?: [^ ]"; then
  echo "\"$1\" needs the form \"type: what changes\", with one of these types: $(echo "$types" | tr '|' ' ')" >&2
  exit 1
fi
