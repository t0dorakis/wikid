#!/bin/sh
# Builds the programs for macOS and Linux from the last commit, and runs the tests on each system.
# Run it on a Mac with an Apple chip and Docker. X64_DOCKER names a Docker host with a real x86
# processor, because Blood needs AVX2 and the emulator on a Mac doesn't have it:
# X64_DOCKER=ssh://my-server npm/build.sh <output folder>
set -eu
: "${X64_DOCKER:?set it to a Docker host with an x86 processor, such as ssh://my-server}"
mkdir -p "${1:?usage: npm/build.sh <output folder>}"
out=$(cd "$1" && pwd)
cd "$(dirname "$0")/.."

source=$(mktemp -d)
trap 'rm -rf "$source"' EXIT
git archive HEAD | tar x -C "$source"
mkdir -p "$out/darwin-arm64"
(cd "$source" && blood pkg fetch && blood test && blood build -o "$out/darwin-arm64/wikid")

# Tests and builds in a container on the Docker host $1. The program comes back on stdout.
linux() {
  mkdir -p "$out/linux-$2"
  docker --host "$1" build -q -t wikid-build npm
  git archive HEAD | docker --host "$1" run --rm -i wikid-build sh -euc '
    {
      tar x
      blood pkg fetch
      blood test
      blood build --target "$(uname -m)-unknown-linux-musl" -o /tmp/wikid
    } >&2
    cat /tmp/wikid' >"$out/linux-$2/wikid"
  chmod +x "$out/linux-$2/wikid"
}
linux "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" arm64
linux "$X64_DOCKER" x64
