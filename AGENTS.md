# WikiD

WikiD is a command line tool in Blood. Read `README.md` for what it does.

- Run `blood guide` for the language and `blood guide std` for the standard library.
- Run `blood check`, `blood test` and `blood lint` after every change. Keep all three clean.
- `src/main.blood` holds the command line. Every command returns one JSON value, and `src/output.blood` prints it.
- Every failure is a `Failure` with a stable code and exit status.
- `src/journey_tests.blood` runs whole command lines in memory. Add a case there for each new behavior.
- Search reads all files on every run. Measure with `bench/compare.mjs` before and after a change to `corpus`, `words` or `search`.
- `src/unicode_tables.blood` is generated. Change `tools/gen-unicode.mjs` instead.
- Windows matters: open paths with `wikid.files.resolve` and read pages with `wikid.files.read`. They handle `\` and `\r\n`.
- `npm/build.sh` runs the tests on macOS and Linux and builds every program. The Windows program uses MinGW-w64, so nobody has to accept Microsoft's license. `npm/pack.mjs` turns the programs into npm packages, one per platform, so that an install fetches only the program it needs.
- Keep the npm packages free of install scripts. pnpm fails an install that has one.
