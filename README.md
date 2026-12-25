# WikiD

WikiD searches and maintains a Markdown wiki that lives in your repository. Say it like "wicked".

People and coding agents use the same commands. Every answer is YAML or JSON. Every search result names the file and the lines to read next.

- **Fast.** One search over 1,200 pages takes about 25 ms. WikiD reads the files fresh every time, so there is no index to build and no stale result.
- **Ranked.** WikiD weighs titles, paths, summaries, headings and body text with BM25+.
- **Checked.** `wikid lint` finds broken links, missing fields, wrong folders and forgotten pages.
- **One file.** The program is about 2 MB. It needs no runtime, no database and no model.

WikiD is young, and it is written in [Blood](https://github.com/anomalyco/blood), a language that is also young. Expect changes before version 1.0.

## Install

```sh
npm install --save-dev @t0dorakis/wikid
npx wikid --help
```

npm fetches only the program for your system, about 1.2 MB. pnpm and Bun work too. The npm command starts through Node, which adds 10 to 100 ms to each call. A program that you build yourself starts directly.

To build it, you need Blood 0.0.22:

```sh
git clone https://github.com/t0dorakis/wikid
cd wikid
blood pkg fetch
blood build -o wikid
```

Then move `wikid` to a folder on your `PATH`.

| System | State |
|---|---|
| macOS with an Apple chip | Works, all tests pass |
| Linux on x86 and ARM | Works, all tests pass. The static program also runs on Alpine |
| Windows on x86 | Works, with the same answers as on macOS. `npm/build.sh` builds it with the free MinGW-w64 libraries |
| macOS with an Intel chip | Doesn't build yet, because of [a Blood issue](https://github.com/anomalyco/blood/issues/179) |

## Start

Run this in your repository:

```sh
wikid init
wikid new --type decision --title "Use Postgres for jobs"
wikid find "postgres jobs"
```

`init` writes a `wikid.config.json` and an empty wiki. It never replaces an existing wiki.

## Commands

| Command | What it does |
|---|---|
| `wikid find "cache rules"` | Ranks pages and shows the lines that match |
| `wikid read wiki/guides/deploy.md` | Reads part of one file |
| `wikid orient` | Shows key documents, new pages and recent artifacts |
| `wikid catalog --type decision` | Lists pages by type, status, source or relation |
| `wikid lint` | Checks pages, links, the event log and the index |
| `wikid new --type guide --title "Deploy"` | Creates a page that passes `lint` |
| `wikid log new --kind research --summary "Tested X"` | Records an event |
| `wikid log list` | Lists events, newest first |
| `wikid init` | Starts a wiki |

Add `--json` for JSON. Add `--help` to any command for its options.

Exit codes: 0 is success, 64 is bad input or a bad configuration, 73 means that the target exists, and 1 is a failed `lint` or any other error.

## How search works

`find` splits your query into words and ranks every page that holds at least one of them. Pages that hold more of your words tend to rank higher. A word of three or more letters also matches longer words that start with it, so `deploy` finds `deployment`. An exact title or file name always comes first.

`find` also covers the thread and visualization folders. A picture or another binary file is found through a text file with the same name, or through a manifest that names it.

WikiD doesn't stem words, correct typing errors or search by meaning.

## Pages

A page is a Markdown file with a short header:

```markdown
---
title: "Use Postgres for jobs"
type: decision
created: 2026-12-25
updated: 2026-12-25
status: draft
immutable: false
relations:
  supersedes: []
  related: ["guides/deploy"]
sources: []
---
# Use Postgres for jobs
```

The folder decides the type. Links can be typed relations, `[[slug]]` or normal Markdown links. `lint` warns about a page without any link after 7 days, and it reports an error after 30 days.

## Configuration

WikiD looks for `wikid.config.json` in the current folder and then in every folder above it. `wikid init` writes a complete example.

| Field | Meaning |
|---|---|
| `wiki` | The wiki folder, its schema page and its index page |
| `repositoryContracts` | Files outside the wiki that also count as knowledge, such as `AGENTS.md` |
| `pageTypes` | For each type: the folder, a date in the file name, required sources, required sections and a template |
| `chronology` | The folder of the event log, or `"enabled": false` |
| `artifacts` | The folders for threads and visualizations |
| `orient` | The sections that `wikid orient` shows |

WikiD refuses unknown fields and paths that lead out of the repository.

## Speed

This table shows the median time of a whole command on 1,200 made-up pages (16 MB), on an Apple M4 with 10 cores, in December 2026.

| Tool | First search | Repeated search | After one edit |
|---|---:|---:|---:|
| **WikiD 0.1.0** | **29 ms** | **25 ms** | **54 ms** |
| hyalo 0.26.1 | 823 ms | 863 ms | 853 ms |
| hyalo 0.26.1, saved index | 883 ms | 170 ms | 858 ms |
| okq 0.12.0 | 1,349 ms | 327 ms | 1,541 ms |
| qmd 2.9.0, `search` | 3,150 ms | 132 ms | 567 ms |
| plasma-ai/wiki 1.11.0 | 2,972 ms | 165 ms | 390 ms |
| ripgrep 16.0.0, no ranking | 33 ms | 17 ms | 55 ms |

"First search" includes building an index, for the tools that need one. "After one edit" includes updating it. The first and third columns come from only two and three runs, and other programs were running, so read small differences as noise.

The tools don't do the same work. hyalo, okq and qmd stem words, and WikiD doesn't. okq ranks sections instead of pages. qmd can also search by meaning, which this table leaves out. ripgrep only lists matching lines. The table compares speed and says nothing about which results are better.

Repeat the test with your own copies of the tools:

```sh
node bench/corpus.mjs /tmp/bench-wiki
WIKID=$PWD/wikid RG=$(which rg) node bench/compare.mjs /tmp/bench-wiki
```

## Develop

```sh
git config core.hooksPath .githooks # once: check every commit and push
tools/check.sh                      # types and lint rules
blood test
node tools/mutate.mjs find
```

The tests are bounded proofs. Each one checks a rule for every case of a finite space, for example all command sequences up to a fixed length. `tools/mutate.mjs` plants mistakes in a module, one at a time, and shows which ones the tests miss.

`tools/gen-unicode.mjs` writes `src/unicode_tables.blood`.

### Release

1. Every change on `main` updates a pull request with the next version and its changelog. The commit subjects decide the version: `fix:` raises the last number and `feat:` raises the middle one.
2. Choose "Approve workflows to run" in that pull request, and merge it when the checks pass. GitHub tests and builds every program, installs the packages on macOS, Linux and Windows, and hands them to npm.
3. Approve the packages under "Staged Packages" on npmjs.com. Users can install the version after that.

## Credits

- WikiD follows WikiC, a TypeScript tool by the same author. On the author's own wiki, both return the same search results.
- The ranking formula and its defaults follow [MiniSearch](https://github.com/lucaong/minisearch) by Luca Ongaro (MIT).
- [Blood](https://github.com/anomalyco/blood) by Kit Langton and its `yaml` and `md` packages do the parsing.

## License

[MIT](LICENSE), Theodor Hillmann
