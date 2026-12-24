# WikiD

WikiD is a command line tool in Blood. Read `README.md` for what it does.

- Run `blood guide` for the language and `blood guide std` for the standard library.
- Run `blood check`, `blood test` and `blood lint` after every change. Keep all three clean.
- `src/main.blood` holds the command line. Every command returns one JSON value, and `src/output.blood` prints it.
- Every failure is a `Failure` with a stable code and exit status.
- `src/journey_tests.blood` runs whole command lines in memory. Add a case there for each new behavior.
- Search reads all files on every run. Measure with `bench/compare.mjs` before and after a change to `corpus`, `words` or `search`.
- `src/unicode_tables.blood` is generated. Change `tools/gen-unicode.mjs` instead.
