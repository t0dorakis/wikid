<div align="center">

<h1><img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/logo.svg" width="460" alt="WikiD"></h1>

**The lab notebook for agents.**

Every experiment starts where the last one ended.<br>
Say it like "wicked". Written in [Blood](https://github.com/anomalyco/blood).

[![npm](https://img.shields.io/npm/v/@t0dorakis/wikid?style=flat-square&color=0f7b4d&labelColor=0c1410)](https://www.npmjs.com/package/@t0dorakis/wikid) [![ci](https://img.shields.io/github/actions/workflow/status/t0dorakis/wikid/release.yml?branch=main&style=flat-square&label=build&color=0f7b4d&labelColor=0c1410)](https://github.com/t0dorakis/wikid/actions) [![platforms](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-0f7b4d?style=flat-square)](docs/install.md#systems) [![license](https://img.shields.io/badge/license-MIT-b3202a?style=flat-square&labelColor=0c1410)](LICENSE)

<a href="https://github.com/t0dorakis/wikid/blob/main/assets/film.mp4"><img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/film.jpg" width="640" alt="Watch the film: a witch in a black hat holds an open book with the word Wikid in blood"></a>

[Watch the film](https://github.com/t0dorakis/wikid/blob/main/assets/film.mp4), 23 seconds with sound

</div>

Your agent runs an experiment. It learns something. Then it forgets, and next week another agent runs the same experiment again.

WikiD is the notebook they share. Agents look up what was tried before they start, and write down what came out when they are done. So the next attempt can build on the last one: **recursive self-improvement, one experiment at a time.**

It is plain Markdown in your repository and one small program. There is no server, no database and no model behind it.

<div align="center">
<img src="https://raw.githubusercontent.com/t0dorakis/wikid/main/assets/demo.svg" width="780" alt="wikid find lists pages with their status, their date and one sentence that says what each one teaches">
</div>

## Set up

Paste this to your coding agent:

```text
Set up WikiD in this repository. Run `npx @t0dorakis/wikid guide setup` and follow it.
```

It asks which pages and rules you want, and adds the check to every commit. You can also [install it yourself](docs/install.md).

## How the loop works

1. **Look up.** `wikid find` lists what is known, one lesson per line, failures included.
2. **Try.** The agent starts from the last result and not from zero.
3. **Write down** what came out, and when it is worth another try.
4. **Correct.** `lint` reports a replaced page that still looks current.

It works on us too. This is from [our own notebook](wiki/index.md):

| Try | What we learned |
|---|---|
| [1](wiki/experiments/2026-12-25-a-section-in-the-agent-instructions-makes-agents-search.md) | A short section in the agent instructions made 8 of 9 runs search. A skill alone reached 2 of 9. |
| [2](wiki/experiments/2026-12-25-a-past-work-line-makes-agents-search.md) | One more line in that section seemed to double the searches. |
| [2, corrected](wiki/experiments/2026-12-25-a-past-work-line-makes-agents-search.md) | **Wrong.** Most of the test agents had never got the instructions. When they had, all 160 runs searched, with and without the line. |

That page now says `invalidated` and why, so nobody has to fall for it again.

## What goes into the notebook

| Page | It answers |
|---|---|
| **Experiment** | Did we try this, what happened, and when is it worth another try? |
| **Decision** | Why is it like this? |
| **Runbook** | How do I repair this? |

Many memory tools keep what was said. A lab notebook keeps **what was tried**, with its result and its limits, reviewed like code. Page types, fields and checks stand in [one file](docs/configuration.md), and pages can stay next to the code they belong to.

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
- The film was rendered with [Bloodshot](https://github.com/anomalyco/bloodshot). The witch is based on the free model of [MakeHuman](https://github.com/makehumancommunity/makehuman) (CC0), the lettering on Monsieur La Doulaise and Federo (OFL). Her voice is synthetic.

## License

[MIT](LICENSE), Theodor Hillmann
