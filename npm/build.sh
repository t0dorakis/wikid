#!/bin/sh
# Tests the last commit and builds the programs for the machine it runs on.
# Usage: npm/build.sh <output folder>
#
# A Mac with an Apple chip needs Blood and builds the programs for both kinds of Mac. Linux needs Docker, and Linux ARM also builds the
# Windows program. Blood needs AVX2 on an x86 processor.
set -eu
mkdir -p "${1:?usage: npm/build.sh <output folder>}"
out=$(cd "$1" && pwd)
cd "$(dirname "$0")/.."

# Runs in a copy of the last commit, on a Mac or in the container. $1 is the output folder.
build='
  set -eu
  mkdir -p "$1/licenses"
  cp "$HOME/.blood/default/LICENSE" "$1/licenses/blood.txt"
  cp "$HOME/.blood/default/THIRD-PARTY-NOTICES.md" "$1/licenses/blood-third-party.md"
  cp "$HOME/.blood/default/UNICODE-LICENSE.txt" "$1/licenses/unicode.txt"
  if [ -d /licenses ]; then cp /licenses/* "$1/licenses"; fi
  blood pkg fetch
  tools/check.sh
  # Runs in a copy, because Blood stops a build when another one starts in the same folder.
  apart() { copy=$(mktemp -d); cp -R . "$copy"; cd "$copy"; "$@"; rm -rf "$copy"; }
  program() { mkdir -p "$1/$2"; apart blood build --target "$4" -o "$1/$2/$3"; }
  apart blood test & jobs=$!
  case "$(uname -sm)" in
    "Darwin arm64")
      program "$1" darwin-arm64 wikid macos-arm64 & jobs="$jobs $!"
      program "$1" darwin-x64 wikid macos-x64 & jobs="$jobs $!"
      ;;
    "Linux x86_64") program "$1" linux-x64 wikid x86_64-unknown-linux-musl & jobs="$jobs $!" ;;
    "Linux aarch64")
      program "$1" linux-arm64 wikid aarch64-unknown-linux-musl & jobs="$jobs $!"
      program "$1" win32-x64 wikid.exe windows-x64 & jobs="$jobs $!"
      ;;
  esac
  for job in $jobs; do wait "$job"; done
'
case "$(uname -sm)" in
  "Darwin arm64")
    source=$(mktemp -d)
    trap 'rm -rf "$source"' EXIT
    git archive HEAD | tar x -C "$source"
    cd "$source"
    sh -c "$build" build "$out"
    ;;
  "Linux x86_64" | "Linux aarch64")
    docker build -q -t wikid-build npm
    # The results come back on stdout.
    git archive HEAD | docker run --rm -i wikid-build sh -euc "{ tar x; sh -c '$build' build /out; } >&2; tar c -C /out ." | tar x -C "$out"
    ;;
  *)
    echo "there is no build for $(uname -sm)" >&2
    exit 1
    ;;
esac
