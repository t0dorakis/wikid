#!/bin/sh
# Installs Blood after comparing the download with the digests below. A new version needs new ones.
set -eu
version=0.0.28
source=c3b7430d145ebedb7248e0b92a86780d14c8c211
installer=29e42b571c5a519500dd65a94a285d20ade25f9a953f78c935f139309b526251
case "$(uname -sm)" in
  "Darwin arm64") name=macos-arm64 digest=67037f4b13d6e8eacfd9f320dac2a02f9f6fe393263bed06d02ba281db2d9ee1 ;;
  "Linux x86_64") name=linux-x86_64 digest=6722f48ec0407017595c0539682077132385607710f1657e3766884a6483365b ;;
  "Linux aarch64") name=linux-arm64 digest=657610f36a2c0b04148a651f2f1308f58ef304e11f2991a4b7e0ad2207db1bce ;;
  *) echo "Blood has no build for $(uname -sm)" >&2; exit 1 ;;
esac
archive=blood-$version-$name.tar.gz
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
get() { curl -fsSL --proto '=https' --retry 3 "$1" -o "$2"; }
get "https://raw.githubusercontent.com/anomalyco/blood/$source/tools/install/install.sh" install.sh
get "https://github.com/anomalyco/blood/releases/download/v$version/$archive" "$archive"
sha() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d ' ' -f 1; }
[ "$(sha install.sh)" = "$installer" ] || { echo "the installer of Blood has changed" >&2; exit 1; }
# The installer compares the archive with this list.
echo "$digest  $archive" > sums.txt
sh install.sh --version "$version" --archive "$archive" --checksums sums.txt
