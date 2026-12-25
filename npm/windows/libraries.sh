#!/bin/sh
# Gives the free MinGW-w64 libraries the file names that Clang asks for, so that the Windows
# program needs nothing from Microsoft's build tools: npm/windows/libraries.sh <output folder>
set -eu
here=$(cd "$(dirname "$0")" && pwd)
from=/usr/x86_64-w64-mingw32/lib
mkdir -p "$1"
cd "$1"
for name in kernel32 synchronization bcrypt ws2_32 ucrt; do cp "$from/lib$name.a" "$name.lib"; done
clang --target=x86_64-pc-windows-msvc -c "$here/start.S" -o start.obj
llvm-ar -M <<SCRIPT
CREATE msvcrt.lib
ADDLIB $from/libmingw32.a
ADDLIB $from/libmingwex.a
ADDMOD $from/crt2.o
ADDMOD start.obj
SAVE
END
SCRIPT
rm start.obj
for name in vcruntime oldnames legacy_stdio_definitions; do llvm-ar rcs "$name.lib"; done
