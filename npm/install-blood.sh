#!/bin/sh
# Installs Blood after comparing the download with the digests below. A new version needs new ones.
set -eu
version=0.0.23
source=f3fc22cb0beab5bef698feaf274a7d472deb61af
installer=efcfc001edd1fe2ca77705a0efbed7b780ce7efc7516ed6d64ec13699e1c6fc3
case "$(uname -sm)" in
  "Darwin arm64") name=macos-arm64 digest=f211878a859e2c230a952092a10b07979783afc18d68ab321f4ea927c3e34355 ;;
  "Linux x86_64") name=linux-x86_64 digest=22bc7b4896607dfc0d69dab91db54416b94367b81646e77d12054f682866ec9a ;;
  "Linux aarch64") name=linux-arm64 digest=d91624e00ac7560d213b17b6e0e44bd147710971a15a4fbd6985bf6efb506d7e ;;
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
