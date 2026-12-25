#!/bin/sh
# Builds every program from the last commit, and runs the tests on macOS, Linux ARM and Linux x86.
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

macos() {
  mkdir -p "$out/darwin-arm64"
  cd "$source"
  blood pkg fetch
  blood test
  blood build -o "$out/darwin-arm64/wikid"
}

# Tests and builds in a container on the Docker host $1. The results come back on stdout.
container() {
  docker --host "$1" build -q -t wikid-build npm
  git archive HEAD | docker --host "$1" run --rm -i -e "NAME=$2" wikid-build sh -euc '
    {
      tar x
      blood pkg fetch
      blood test
      mkdir -p "/out/$NAME" /out/win32-x64
      blood build --target "$(uname -m)-unknown-linux-musl" -o "/out/$NAME/wikid"
      if [ "$NAME" = linux-x64 ]; then blood build --target windows-x64 -o /out/win32-x64/wikid.exe; fi
      cp -R /licenses /out/licenses
    } >&2
    tar c -C /out .' | tar x -C "$out"
}

macos & a=$!
container "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" linux-arm64 & b=$!
container "$X64_DOCKER" linux-x64 & c=$!
wait $a && wait $b && wait $c
