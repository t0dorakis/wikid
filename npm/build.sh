#!/bin/sh
# Tests the last commit and builds the programs for the machine it runs on.
# Usage: npm/build.sh <output folder>
#
# A Mac needs Blood and builds its own program. Linux needs Docker, and Linux x86 also builds the
# Windows program. Blood needs a real x86 processor with AVX2 for that.
set -eu
mkdir -p "${1:?usage: npm/build.sh <output folder>}"
out=$(cd "$1" && pwd)
cd "$(dirname "$0")/.."

case "$(uname -sm)" in
  "Darwin arm64")
    source=$(mktemp -d)
    trap 'rm -rf "$source"' EXIT
    git archive HEAD | tar x -C "$source"
    mkdir -p "$out/darwin-arm64"
    cd "$source"
    blood pkg fetch
    blood test
    blood build -o "$out/darwin-arm64/wikid"
    ;;
  "Linux x86_64" | "Linux aarch64")
    version=$(sed -n 's/.*toolchain: "\(.*\)".*/\1/p' package.blood)
    docker build -q --build-arg "BLOOD_VERSION=$version" -t wikid-build npm
    # The results come back on stdout.
    git archive HEAD | docker run --rm -i wikid-build sh -euc '
      {
        tar x
        blood pkg fetch
        blood test
        case "$(uname -m)" in x86_64) name=linux-x64 ;; *) name=linux-arm64 ;; esac
        mkdir -p "/out/$name"
        blood build --target "$(uname -m)-unknown-linux-musl" -o "/out/$name/wikid"
        if [ "$name" = linux-x64 ]; then
          mkdir /out/win32-x64
          blood build --target windows-x64 -o /out/win32-x64/wikid.exe
          cp -R /licenses /out/licenses
        fi
      } >&2
      tar c -C /out .' | tar x -C "$out"
    ;;
  *)
    echo "there is no build for $(uname -sm)" >&2
    exit 1
    ;;
esac
