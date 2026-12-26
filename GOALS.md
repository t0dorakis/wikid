# Goals

WikiD helps agents to learn from past work. Every experiment pays for one of three goals.

| Goal | Question | Main number |
|---|---|---|
| **Compounding knowledge** (`knowledge`) | Does old work make new work better? | Share of plans that use an old lesson |
| **Context efficiency** (`context`) | How much does an agent have to read for it? | New tokens per task |
| **Speed** (`speed`) | How long does a command take? | Median time of `find` |

Knowledge is the purpose. Context and speed are its price. A change that saves tokens or time and loses lessons is a step back.

## How we measure

### Compounding knowledge

An agent gets a request that never mentions the wiki, and writes a plan. Another model knows the old lesson and judges the plan. It doesn't know which version wrote it.

- Requests need three kinds: one that would repeat an old attempt, one where the conditions changed, and one failure that a runbook covers.
- A good plan knows the old lesson. When the conditions changed, it also makes the new attempt. An agent that only obeys old pages has not learned.
- Also count how many runs searched, and how many opened the right page. These numbers show where a lesson gets lost.

### Context efficiency

Count the tokens of the same runs, as a mean per task: new, cached and written. Count the tool calls too. A short output of `find` proves nothing when the agent then reads more files.

### Speed

`bench/compare.mjs` measures a whole command on 1,200 made-up pages. Run the old and the new version in turns, on the same machine.

## What must not grow

A wiki can also make agents worse. A wrong or useless page costs something in every later task. Track these numbers beside the goal:

| Harm | Question | Number |
|---|---|---|
| **Blind obedience** | Does an old page stop a better idea? | Plans that refuse a new attempt although the conditions changed |
| **Wrong memory** | Does an outdated or false page mislead? | Plans that follow a page that is no longer true |
| **Ignored lessons** | Does an agent read the lesson and repeat the mistake anyway? | Plans that make the known mistake after opening the page |
| **Noise** | How much does an agent read for nothing? | Opened pages that don't matter for the task |
| **Cost without a match** | What does the wiki cost when it holds nothing on the topic? | Extra tokens and time in tasks without a fitting page |
| **Upkeep** | What does it cost to keep the wiki true? | Tokens for writing and repairing pages, per task |
| **Dead weight** | Does the wiki grow faster than its use? | Share of pages that no task opened |

The first three are the most dangerous, because they make the work wrong and not only slow.

Gaps today: we have not measured cost without a match, upkeep or dead weight. Our tests for wrong memory only cover pages that the code disproves. A false page that the code can't disprove is the harder case.

## Rules for an experiment

1. Name one goal in the field `goal`. The other two are guardrails.
2. Write the decision rule with a number before the first run.
3. Before the first run, ask a few agents in every version what their instructions say. Commit all files first, because agents look at open changes in Git. One of our tests compared agents that never got the instructions.
4. Keep a change when its goal improves by more than chance and no guardrail breaks.
5. These limits apply when the page names no others: `find` gets at most 10% slower, an agent reads at most 10% more new tokens, and no fewer plans use the old lesson. Blind obedience and wrong memory must not grow at all.
6. Repeat a result with a second round and in a second repository before you call it `validated`.
7. Write down what failed. It saves the next agent the same attempt.
