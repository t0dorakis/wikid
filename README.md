<div align="center">

<img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/witch.webp" width="480" alt="A green witch in a black pointed hat holds an open spellbook. The word WikiD is written across its pages in blood.">

<h1>WikiD</h1>

**The lab notebook for agents.**

They write down what they tried, so the next one doesn't have to find out again.<br>
Say it like "wicked". Written in [Blood](https://github.com/anomalyco/blood).

[![npm](https://img.shields.io/npm/v/@t0dorakis/wikid?style=flat-square&color=0f7b4d&labelColor=0c1410)](https://www.npmjs.com/package/@t0dorakis/wikid) [![ci](https://img.shields.io/github/actions/workflow/status/t0dorakis/wikid/release.yml?branch=main&style=flat-square&label=build&color=0f7b4d&labelColor=0c1410)](https://github.com/t0dorakis/wikid/actions) [![platforms](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-0f7b4d?style=flat-square)](docs/install.md#systems) [![license](https://img.shields.io/badge/license-MIT-b3202a?style=flat-square&labelColor=0c1410)](LICENSE)

</div>

Your agent has a great idea. Another agent had it last week, and it failed. Nobody wrote that down.

WikiD keeps experiments, decisions and runbooks as plain Markdown in your repository. Agents search them before they work and add to them afterwards. There is no server, no database and no model behind it, only files and one small program.

<div align="center">
<img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/demo.svg" width="780" alt="wikid find lists pages with their status, their date and one sentence that says what each one teaches">
</div>

## Set up

Paste this to your coding agent:

```text
Set up WikiD in this repository. Run `npx @t0dorakis/wikid guide setup` and follow it.
```

It asks which pages and rules you want, and adds the check to every commit. You can also [install it yourself](docs/install.md).

## What goes into the notebook

| Page | It answers |
|---|---|
| **Experiment** | Did we try this, what happened, and when is it worth another try? |
| **Decision** | Why is it like this? |
| **Runbook** | How do I repair this? |

- **A search is a list of lessons.** Every page says in one sentence what it teaches. An agent reads the list and opens only the pages that matter.
- **Old knowledge is marked.** Every page has a status, and `lint` reports a replaced page that still looks current.
- **The rules are yours.** Page types, fields and checks stand in [one file](docs/configuration.md). Pages can also stay next to the code they belong to.

[Our own notebook](wiki/index.md) shows it in use, with the experiments that failed.

## Speed

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/speed-dark.svg">
  <img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/speed-light.svg" width="780" alt="First search over 1,200 pages: WikiD 29 ms, ripgrep 33 ms, hyalo 823 ms, okq 1,349 ms, plasma-ai/wiki 2,972 ms, qmd 3,150 ms">
</picture>

A first search over 1,200 pages takes **29 ms**, a repeated one **25 ms**, and one after an edit **54 ms**, measured on an Apple M4. There is no index to build or to keep fresh. The chart shows the first search. Other tools get faster once they have an index, and they don't all do the same work. [All numbers and conditions](docs/speed.md)

## Read more

| You want to | People | Agents |
|---|---|---|
| Use the notebook | [Commands and search](docs/commands.md) | `wikid guide` |
| Set it up or change its rules | [Configuration](docs/configuration.md) | `wikid guide setup` |
| Install or build it | [Install](docs/install.md) | `wikid guide setup` |
| Work on WikiD | [Develop](docs/develop.md) | [AGENTS.md](AGENTS.md) |

In this repository, `wikid find` searches these documents too.

> [!NOTE]
> WikiD is young, and so is Blood. Expect changes before version 1.0.

## Credits

- WikiD follows WikiC, a TypeScript tool by the same author. On the author's own wiki, both return the same search results.
- The ranking formula and its defaults follow [MiniSearch](https://github.com/lucaong/minisearch) by Luca Ongaro (MIT).
- [Blood](https://github.com/anomalyco/blood) by Kit Langton and its `yaml` and `md` packages do the parsing.
- GPT-6.3 Astra drew the witch.

## License

[MIT](LICENSE), Theodor Hillmann
