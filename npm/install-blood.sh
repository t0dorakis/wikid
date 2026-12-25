#!/bin/sh
# Installs Blood after comparing the download with the digests below. A new version needs new ones.
set -eu
version=0.0.22
source=0d07ddcf89721ce27cff19f8a346029fc0f28937
installer=1ea6e84a721766502bac2cdcb22c96eb5157e161f321ef13d95f656d68ffc6cd
case "$(uname -sm)" in
  "Darwin arm64") name=macos-arm64 digest=c25990eff1787df0a1be04a66173f5f46c32d0c9c90766ec3b28a70d6f17d5c4 ;;
  "Linux x86_64") name=linux-x86_64 digest=f2189452575967f00d754e8a9c67dc6a915f9d8e8110b65514dcf52547e20b7b ;;
  "Linux aarch64") name=linux-arm64 digest=2a40114ff137097ea3910351f8859762712af567d5d4387ccf92ed15071da468 ;;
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
