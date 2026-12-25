# WikiD

WikiD is a command line tool in Blood. Read `README.md` for what it does.

- Run `blood guide` for the language and `blood guide std` for the standard library.
- Run `blood check`, `blood test` and `blood lint` after every change. Keep all three clean.
- `src/main.blood` holds the command line. Every command returns one JSON value, and `src/output.blood` prints it.
- Every failure is a `Failure` with a stable code and exit status.
- Tests are proofs. Each one states a rule and checks it for every case of a finite space, such as all texts of up to six characters from a small alphabet. `src/proof_tests.blood` lists the cases. `src/repo_tests.blood` builds a repository in memory.
- State the expected result a second way in a test. Don't repeat the code under test.
- A proof covers its space and nothing beyond it. Choose the alphabet so that every branch of the code has a case.
- Run `node tools/mutate.mjs <module>` for each module you change. It plants mistakes one at a time and prints those that no test notices. Extend a proof for each one, or simplify the code when the mistake makes no difference. Leave a mistake only when it never changes the output.
- Search reads all files on every run. Measure with `bench/compare.mjs` before and after a change to `corpus`, `words` or `search`.
- `src/unicode_tables.blood` is generated. Change `tools/gen-unicode.mjs` instead.
- Write commit subjects as Conventional Commits, because they decide the next version and fill `CHANGELOG.md`. Never change a version number by hand.
- Windows matters: open paths with `wikid.files.resolve` and read pages with `wikid.files.read`. They handle `\` and `\r\n`.
- `npm/build.sh` runs the tests on macOS and Linux and builds every program. The Windows program uses MinGW-w64, so nobody has to accept Microsoft's license. `npm/pack.mjs` turns the programs into npm packages, one per platform, so that an install fetches only the program it needs.
- Keep the npm packages free of install scripts. pnpm fails an install that has one.
