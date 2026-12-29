---
title: "Install"
type: doc
description: "Install WikiD with npm, pnpm or Bun on macOS with an Apple chip, Linux and Windows, or build it from source; a Mac with an Intel chip does not work yet."
created: 2026-12-29
updated: 2026-12-29
---
# Install

```sh
npm install --save-dev @t0dorakis/wikid
npx @t0dorakis/wikid init
npx @t0dorakis/wikid new --type decision --title "Use Postgres for jobs" \
  --set description="Keep jobs in Postgres, because a second store for them went out of sync."
npx @t0dorakis/wikid find "postgres jobs"
```

npm fetches only the program for your system, about 1.2 MB. pnpm and Bun work too. The npm command starts through Node, which adds 10 to 100 ms to each call. A program that you build yourself starts directly.

## Systems

| System | State |
|---|---|
| macOS with an Apple chip | Works, all tests pass |
| Linux on x86 and ARM | Works, all tests pass. The static program also runs on Alpine |
| Windows on x86 | Works, with the same answers as on macOS |
| macOS with an Intel chip | Doesn't build yet, because of [a Blood issue](https://github.com/anomalyco/blood/issues/179) |

## Build it from source

You need Blood 0.0.23:

```sh
git clone https://github.com/t0dorakis/wikid
cd wikid
blood pkg fetch
blood build -o wikid
```

Then move `wikid` to a folder on your `PATH`. `npm/build.sh` builds the Windows program with the free MinGW-w64 libraries.
