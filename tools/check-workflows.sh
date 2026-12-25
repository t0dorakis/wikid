#!/bin/sh
# Checks the GitHub workflows for errors and for risks, and that actions.lock covers every action.
# It needs Docker and `gh extension install github/gh-actions-lock --pin v0.5.1`.
set -eu
cd "$(dirname "$0")/.."
run() { docker run --rm -v "$PWD:/repo:ro" -w /repo "$@"; }
run rhysd/actionlint:1.7.12@sha256:b1934ee5f1c509618f2508e6eb47ee0d3520686341fec936f3b79331f9315667 -color
run ghcr.io/zizmorcore/zizmor:1.33.0@sha256:1b9bebe30894567d922aa8467ec3b6d39d8f4f65b7736addbda6e83d1b0c477f \
  --offline --strict-collection --persona auditor --config .github/zizmor.yml .github
gh actions-lock --verify
