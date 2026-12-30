# Set up WikiD in a repository

These steps are for the agent that does the work. The result is a wiki that fits the repository, rules in `wikid.config.json`, and a check on every commit.

## 1. Look around

- Does the repository already have knowledge pages, such as `docs/adr`, `docs/runbooks`, `specs` or `notes`? Note their folders, headers and status words, and how many pages use each.
- Which package manager, Git hooks and CI does it use?
- Where do the agents of this repository get their instructions? Look for `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules`, and links or imports between them.

## 2. Ask once

Put your proposal and these questions into one message. Take the default when the person has no opinion.

| Question | Default |
|---|---|
| Which page types? | Decisions (ADRs), experiments and runbooks |
| New wiki or existing folder? | The existing folder if there is one, otherwise `wiki/` |
| Which header fields, and which are required? | `title`, `type`, `description`, `created`, `updated` and `status` |
| Which documents outside the wiki count as knowledge? | The ones that exist, such as `README.md` or `GLOSSARY.md` |
| An event log besides Git? | No, unless events happen outside Git |

## 3. Install and start

```sh
npm install --save-dev @t0dorakis/wikid
```

Use the package manager of the repository. In a repository without one, run `npm install --global @t0dorakis/wikid`.

The commands below start with `npx @t0dorakis/wikid`. Replace that when the repository runs its tools in another way, such as `pnpm exec wikid`, or `wikid` after a global installation. Write your choice into `command` in the configuration, so that WikiD proposes commands that work. Never run `npx wikid`, because the short name belongs to a different package on npm.

**For a new wiki,** run `npx @t0dorakis/wikid init --title "Knowledge of <project>"`. It writes the configuration below and an empty wiki.

**For existing pages,** read [step 5](#5-convert-existing-pages) now, because you merge names and statuses before you configure them. Then write the configuration. Copy it from below into `wikid.config.json` in the root of the repository. Set `wiki.root` and each `folder` to the folders that exist, and remove the page types that nobody wants. Then run `npx @t0dorakis/wikid init --title "Knowledge of <project>"`. It adds only the files and folders that are missing and never changes an existing page.

```json
{
  "$schema": "https://raw.githubusercontent.com/t0dorakis/wikid/main/schema.json",
  "version": 1,
  "command": "npx @t0dorakis/wikid",
  "wiki": { "root": "wiki", "schema": "SCHEMA.md", "index": "index.md" },
  "documents": [],
  "fields": {
    "title": { "type": "string", "required": true },
    "type": { "type": "string", "required": true },
    "description": { "type": "string", "required": true, "maxLength": 200 },
    "created": { "type": "date", "required": true },
    "updated": { "type": "date", "required": true },
    "sources": { "type": "pages" }
  },
  "relations": ["supersedes", "related"],
  "pageTypes": {
    "decision": {
      "folder": "decisions",
      "datePrefix": true,
      "fields": {
        "status": {
          "type": "string",
          "required": true,
          "values": ["proposed", "accepted", "rejected", "superseded"],
          "default": "proposed"
        }
      },
      "requiredSections": ["Context", "Decision", "Consequences"]
    },
    "experiment": {
      "folder": "experiments",
      "datePrefix": true,
      "fields": {
        "status": {
          "type": "string",
          "required": true,
          "values": ["proposed", "running", "validated", "invalidated", "inconclusive", "superseded"],
          "default": "proposed"
        }
      },
      "requiredSections": ["Result", "Valid for", "Problem", "Change", "Decision rule", "Measurement"]
    },
    "runbook": {
      "folder": "runbooks",
      "fields": {
        "status": {
          "type": "string",
          "required": true,
          "values": ["draft", "active", "superseded", "archived"],
          "default": "draft"
        }
      },
      "requiredSections": ["Symptom", "Confirm", "Diagnosis", "Fix", "Verify"]
    }
  },
  "log": { "enabled": false, "folder": "log" },
  "find": { "sentence": "description", "limit": 30 },
  "orient": {
    "sections": [
      { "id": "decisions", "pageType": "decision", "limit": 5 },
      { "id": "experiments", "pageType": "experiment", "limit": 5 },
      { "id": "runbooks", "pageType": "runbook", "limit": 5 }
    ]
  },
  "lint": {
    "rootPages": "error",
    "unmappedFolders": "error",
    "duplicateNames": "error",
    "brokenReferences": "error",
    "brokenWikilinks": "warn",
    "ambiguousWikilinks": "error",
    "supersededPages": "error",
    "overduePages": "warn",
    "unconnectedPages": "off"
  }
}
```

`description` is the one sentence that `find` shows for a page, and `npx @t0dorakis/wikid guide` explains how to write it.

`sources` lists the pages that a page builds on, and `related` links pages without a stronger reason. Both are optional in a page, and you can remove them.

All folders except `wiki.root`, `documents` and `alsoIn` count from `wiki.root`.

## 4. Fit the configuration

A part that you leave out is off. [schema.json](https://raw.githubusercontent.com/t0dorakis/wikid/main/schema.json) explains every option.

| To do this | Change this |
|---|---|
| Turn the event log on | `"log": { "enabled": true, "folder": "log" }` |
| Check documents outside the wiki | `"documents": ["README.md", "GLOSSARY.md"]` |
| Add a header field | `"fields": { "owner": { "type": "string", "required": true } }` |
| Add a field to one page type only | The same `fields` inside the page type |
| Allow only some values | `"values": ["web", "app"]` in the field |
| Fill in a field for new pages | `"default": "web"` in the field |
| Limit the length of a text | `"maxLength": 200` in the field |
| Get a warning when a date has passed | `"dueWhile": ["draft"]` in a date field, with the statuses in which the date counts |
| Use another field for the sentence in `find`, or show fewer pages | `"find": { "sentence": "summary", "limit": 15 }` |
| Demand sections | `"requiredSections": ["Context", "Decision"]` in the page type |
| Write your own first text | `"template": "# {{title}}\n\n..."` in the page type |
| Keep pages next to the code as well | `"alsoIn": ["services/*/runbooks"]` in the page type, see [below](#pages-next-to-the-code) |
| Work without an index or schema page | Remove `index` or `schema` from `wiki` |
| Keep pages in folders without a type | `"lint": { "unmappedFolders": "off" }` |
| Get a warning about pages without links | `"lint": { "unconnectedPages": { "warnAfterDays": 30 } }` |
| Search working material and HTML pages too | `"artifacts": { "threads": "threads", "visualizations": "visualizations" }` |

Every other check in `lint` can be `"off"`, `"warn"` or `"error"`.

Fields have the types `string`, `boolean`, `number`, `date`, `list` and `pages`. `pages` is a list of pages in the wiki, and `lint` checks that they exist.

### Pages next to the code

In a repository with several services or packages, some pages matter to only one of them. Leave such a page with its service, and let `alsoIn` name the folders:

```json
"runbook": {
  "folder": "runbooks",
  "alsoIn": ["services/*/runbooks"]
}
```

- `*` stands for the name of one folder. The paths count from the root of the repository, and a folder that doesn't exist yet is fine.
- `find`, `catalog`, `read` and `lint` treat these pages like the ones in the wiki. One search covers everything.
- `wikid new --type runbook --in services/pay/runbooks --title "..."` creates a page there. Without `--in`, the page goes into the wiki.
- A page belongs to the smallest part of the repository that it is true for. A runbook for one service stays with that service. A decision that affects several services belongs in the wiki.
- Other pages name such a page by its whole path without `.md`, as in `services/pay/runbooks/refund-fails`. Two services can use the same file name.
- When all pages of a type stand elsewhere, delete its folder in the wiki. The index then names the folders from `alsoIn`, and `lint` prints the new text.
- A `README.md` in such a folder is no page. Folders below it need their own entry, such as `"docs/runbooks/*"`.

### More page types

Copy what the repository needs into `pageTypes`. Give every type a status with `superseded`, so that readers can tell old knowledge from current knowledge.

```json
"spec": {
  "folder": "specs",
  "datePrefix": true,
  "fields": {
    "status": { "type": "string", "required": true, "values": ["draft", "accepted", "implemented", "superseded"], "default": "draft" }
  },
  "requiredSections": ["Goal", "Behavior", "Out of scope", "Acceptance criteria"]
},
"plan": {
  "folder": "plans",
  "datePrefix": true,
  "fields": {
    "status": { "type": "string", "required": true, "values": ["draft", "active", "completed", "superseded", "archived"], "default": "draft" }
  },
  "requiredSections": ["Goal", "Approach", "Steps"]
},
"research": {
  "folder": "research",
  "datePrefix": true,
  "fields": {
    "status": { "type": "string", "required": true, "values": ["active", "superseded"], "default": "active" },
    "sources": { "type": "pages", "required": true }
  },
  "requiredSections": ["Question", "Findings"]
},
"guide": {
  "folder": "guides",
  "fields": {
    "status": { "type": "string", "required": true, "values": ["draft", "active", "superseded"], "default": "draft" }
  }
},
"ledger": {
  "folder": "ledgers",
  "fields": {
    "status": { "type": "string", "required": true, "values": ["active", "superseded"], "default": "active" }
  }
}
```

A ledger is one page that collects the results of many experiments, with one row for each.

After you add or remove a type, run `npx @t0dorakis/wikid lint`. It prints the new text for the index page.

## 5. Convert existing pages

Skip this step when there are none.

### Merge what means the same

Old pages often use many words for one thing, because many people and agents wrote them. Don't copy that into the configuration. `lint` would accept it, but nobody could filter the wiki any more.

1. List every folder, page type, status, header field and tag that the pages use, and count them. Include status lines in the text.
2. Merge the ones that mean the same. Do this for each list, and write the result down as a table from old to new.
3. Write only the new names into the configuration. Then convert the pages with the table.

| What | Rule | Example |
|---|---|---|
| Status | At most six per type. Each one tells the reader something different about whether to trust or follow the page. | `done`, `complete`, `completed`, `implemented` and `verified` become `completed` |
| Page type | One type for each question that readers ask. An old type with only a few pages usually belongs to another one. | `plans-yolo`, `proposals` and `plans` become `plan` |
| Header field | One name for each meaning | `date`, `created_at` and `Date:` become `created` |
| File name | One pattern for each type | `2026-01-15-topic.md` for plans, `topic.md` for runbooks |

- Start from the status words above, and add one only when the pages need it.
- Decide by the meaning in the page, not by the word. A plan that is `ready` hasn't started, so it is a `draft` or `active`, and not `completed`.
- When a page has no status, look for evidence in the page, the code or Git. Without evidence, use the most careful status, such as `draft` or `archived`. Don't invent a status like `unknown`.
- Show the table to the person before you convert, if somebody can answer. Put it into the commit message in any case.

### Move the pages

- Leave pages that sit next to their code where they are, and name their folders in [`alsoIn`](#pages-next-to-the-code).
- Keep the other pages directly in the folder of their type. `lint` reports pages in folders below it. Turn `plans/checkout/step-1.md` into `plans/checkout-step-1.md`, and link the parts with `related`.
- Give every page a file name that no other page has. Two pages called `root.md` or `README.md` can't be told apart.
- Move pictures, scripts and other files along, and correct the links to everything that moved, also in code and configuration.
- Write a script for more than a few pages. Count pages and other files before and after, and compare the texts, so that nothing gets lost.

### Write the headers

Every page needs a header between two `---` lines. Take the values from the page or from Git, and never guess them. Fields that the configuration doesn't name can stay.

| Field | Where it comes from |
|---|---|
| `title` | The first heading, without a number |
| `type` | The page type of the folder |
| `description` | You write it. See below |
| `created` | The date in the page, or `git log --follow --format=%cs -- <file> \| tail -1` |
| `updated` | The last change of the meaning, or the same as `created` |
| `status` | The status in the page, translated with your table |
| `relations` | "Superseded by 3" in page 1 becomes `supersedes` in page 3 |

A header after the conversion:

```markdown
---
title: "Use SQLite"
type: decision
description: "Use SQLite and not Postgres, because every customer runs the program on one machine without a server."
created: 2025-09-20
updated: 2025-09-20
status: accepted
relations:
  supersedes:
    - "adr/0001-use-postgres"
---
```

- Name a page by its folder and its file name without `.md`, as in `adr/0001-use-postgres`.
- Write the sentence of a page after you read the whole page, not from its title. It states the lesson: the rule and its reason, the result of the experiment, or the failure and its repair. For many pages, give each helper a part of them, and check a sample against the pages. Good sentences bring more than any other step here.
- An experiment that nobody finished has no result. Set it to `inconclusive` and say so in the sentence, or ask who can finish it.
- Split a runbook that covers several failures, one page for each.
- Remove the old date and status lines from the text, so that nobody has to keep both.
- Keep good file names, because other files link to them. For numbered names, leave `datePrefix` out and create new pages with `--slug 0004-use-redis`.
- Rename headings, or change `requiredSections` to the headings that the pages already have.

## 6. Tell the agents

First, replace each `TODO` in the schema page. Say in one or two sentences per type when to write a page and when not to.

Then change what agents do in every session. They only use the wiki when their standing instructions say so, because a skill alone is easy to miss. Add a short section to the instructions that they always load. This is a good start:

```markdown
## Wiki

`wiki/` is the memory of this repository: decisions, experiments and runbooks. Keep lasting knowledge there and not in a private memory.

- Before a design choice, a fix or an experiment, run `npx @t0dorakis/wikid find "<two or three words>"` once. It lists up to 30 pages with one sentence each. Read only the pages whose sentence matters for the change, usually one or two, also when it is about a side effect that the request does not mention.
- Treat a page as evidence and not as an order. Check in the code that its reason still holds. An old failure rules out the same attempt under the same conditions, and not a new idea.
- Put one line `Past work:` into your plan or pull request. Name the pages and what you take from them, or write `none found`.
- Afterwards, record what you decided, measured or repaired in the same change as the code. `npx @t0dorakis/wikid guide` explains how.
- Run `npx @t0dorakis/wikid lint` after every change in the wiki.
```

You decide where it goes and how it reads:

- Every agent that works here has to load it, and no agent should load it twice. When one file links to another or imports it, change only the original.
- When there are no instructions yet, create `AGENTS.md`. Most agents read it.
- Don't send agents to the schema page or the index before a search. `find` already says what each page teaches, and every extra file costs time. The schema page is for writing.
- Fit the text to the page types, the folder and the command of this repository. Merge it with rules about knowledge or documentation that exist, and remove what contradicts it.
- Keep it short, because some repositories limit the size of these files. But keep all five rules. Most of all, keep the exact `find` command, because few agents search when the instructions only point to a skill or a folder. `guide` holds the details and always matches the installed version.

The npm package also contains the same text as a skill, in `node_modules/@t0dorakis/wikid/skills/wikid`. Link or copy it only when the repository manages its skills.

## 7. Check every commit

Add `npx @t0dorakis/wikid lint` to the pre-commit hook that exists, and to the CI job that every pull request needs. `lint` exits with 1 when it finds an error, and warnings don't fail it.

Run `npm ci` before the check in CI, so that it uses the version from the lock file. Without an installed package, `npx` fetches the newest version.

If there is no hook yet, commit one as `.githooks/pre-commit`, make it executable, and run `git config core.hooksPath .githooks`. Every clone needs that command once, so add it to the instructions for agents:

```sh
#!/bin/sh
exec npx @t0dorakis/wikid lint
```

If there is no CI, say so in your report instead of adding one.

## 8. Prove it

1. Make sure that the wiki holds two or three real pages. If it is empty, write down decisions that the code or its history proves. Don't invent any.
2. Run `npx @t0dorakis/wikid lint` until it reports no errors.
3. Search for one of the pages with other words than its title: `npx @t0dorakis/wikid find "<words>"`.
4. Run `npx @t0dorakis/wikid catalog --type <type> --status <status>` for a few combinations. Two statuses that you can't explain apart belong together.
5. Tell the person which types, statuses, fields and checks are on, what you merged, where you put the section for agents, and what you left out.
