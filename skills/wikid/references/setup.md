# Set up WikiD in a repository

These steps are for the agent that does the work. The result is a wiki that fits the repository, rules in `wikid.config.json`, and a check on every commit.

## 1. Look around

- Does the repository already have knowledge pages, such as `docs/adr`, `docs/runbooks`, `specs` or `notes`? Note their folders, headers and status words.
- Which package manager, Git hooks and CI does it use?
- Is there an `AGENTS.md` or `CLAUDE.md`?

## 2. Ask once

Put your proposal and these questions into one message. Take the default when the person has no opinion.

| Question | Default |
|---|---|
| Which page types? | Decisions (ADRs), experiments and runbooks |
| New wiki or existing folder? | The existing folder if there is one, otherwise `wiki/` |
| Which header fields, and which are required? | `title`, `type`, `created`, `updated` and `status` |
| Which documents outside the wiki count as knowledge? | The ones that exist, such as `README.md` or `GLOSSARY.md` |
| An event log besides Git? | No, unless events happen outside Git |

## 3. Install and start

```sh
npm install --save-dev @t0dorakis/wikid
```

Always write the full name after `npx`. The short name `wikid` belongs to a different package on npm.

**For a new wiki,** run `npx @t0dorakis/wikid init --title "Knowledge of <project>"`. It writes the configuration below and an empty wiki.

**For an existing folder,** write the configuration first. Copy it from below into `wikid.config.json` in the root of the repository. Set `wiki.root` and each `folder` to the folders that exist, and remove the page types that nobody wants. Then run `npx @t0dorakis/wikid init --title "Knowledge of <project>"`. It adds only the files and folders that are missing and never changes an existing page.

```json
{
  "$schema": "https://raw.githubusercontent.com/t0dorakis/wikid/main/schema.json",
  "version": 1,
  "wiki": { "root": "wiki", "schema": "SCHEMA.md", "index": "index.md" },
  "documents": [],
  "fields": {
    "title": { "type": "string", "required": true },
    "type": { "type": "string", "required": true },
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
      "requiredSections": ["Problem", "Evidence", "Intervention", "Hypothesis", "Expected outcome", "Measurement", "Learnings"]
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
      "requiredSections": ["Symptom", "Diagnosis", "Fix", "Evidence"]
    }
  },
  "log": { "enabled": false, "folder": "log" },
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
    "unconnectedPages": "off"
  }
}
```

`sources` lists the pages that a page builds on, and `related` links pages without a stronger reason. Both are optional in a page, and you can remove them.

All folders except `wiki.root` and `documents` count from `wiki.root`.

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
| Demand sections | `"requiredSections": ["Context", "Decision"]` in the page type |
| Write your own first text | `"template": "# {{title}}\n\n..."` in the page type |
| Work without an index or schema page | Remove `index` or `schema` from `wiki` |
| Keep pages in folders without a type | `"lint": { "unmappedFolders": "off" }` |
| Get a warning about pages without links | `"lint": { "unconnectedPages": { "warnAfterDays": 30 } }` |
| Search working material and HTML pages too | `"artifacts": { "threads": "threads", "visualizations": "visualizations" }` |

Every other check in `lint` can be `"off"`, `"warn"` or `"error"`.

Fields have the types `string`, `boolean`, `number`, `date`, `list` and `pages`. `pages` is a list of pages in the wiki, and `lint` checks that they exist.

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

Skip this step when there are none. Every page needs a header between two `---` lines. Take the values from the page or from Git, and never guess them:

| Field | Where it comes from |
|---|---|
| `title` | The first heading, without a number |
| `type` | The page type of the folder |
| `created` | The date in the page, or `git log --follow --format=%cs -- <file> \| tail -1` |
| `updated` | The last change of the meaning, or the same as `created` |
| `status` | The status in the page, as one of the allowed `values` |
| `relations` | "Superseded by 3" in page 1 becomes `supersedes` in page 3 |

A header after the conversion:

```markdown
---
title: "Use SQLite"
type: decision
created: 2025-09-20
updated: 2025-09-20
status: accepted
relations:
  supersedes:
    - "adr/0001-use-postgres"
---
```

- Name a page by its folder and its file name without `.md`, as in `adr/0001-use-postgres`.
- Remove the old date and status lines from the text, so that nobody has to keep both.
- Keep the file names when other files link to them. For numbered names, leave `datePrefix` out and create new pages with `--slug 0004-use-redis`.
- Rename headings, or change `requiredSections` to the headings that the pages already have.

## 6. Explain the wiki

Replace each `TODO` in the schema page. Say in one or two sentences per type when to write a page and when not to.

Add this to `AGENTS.md` or `CLAUDE.md`, and change it to fit your page types:

```markdown
## Wiki

`wiki/` holds our decisions, experiments and runbooks. The `wikid` skill explains the commands.

- Before a design choice, a fix or an experiment, run `npx @t0dorakis/wikid find "<topic>"` and read the pages it names.
- Record a decision, an experiment or a repaired failure in the same change, with `npx @t0dorakis/wikid new`.
- Run `npx @t0dorakis/wikid lint` after every change in the wiki.
```

Install the skill for your coding agents:

```sh
npx skills add t0dorakis/wikid
```

## 7. Check every commit

Add `npx @t0dorakis/wikid lint` to the pre-commit hook that exists, and to the CI job that every pull request needs. `lint` exits with 1 when it finds an error, and warnings don't fail it.

Run `npm ci` before the check in CI, so that it uses the version from the lock file. Without an installed package, `npx` fetches the newest version.

If there is no hook yet, commit one as `.githooks/pre-commit`, make it executable, and run `git config core.hooksPath .githooks`. Every clone needs that command once, so add it to `AGENTS.md`:

```sh
#!/bin/sh
exec npx @t0dorakis/wikid lint
```

If there is no CI, say so in your report instead of adding one.

## 8. Prove it

1. Make sure that the wiki holds two or three real pages. If it is empty, write down decisions that the code or its history proves. Don't invent any.
2. Run `npx @t0dorakis/wikid lint` until it reports no errors.
3. Search for one of the pages with other words than its title: `npx @t0dorakis/wikid find "<words>"`.
4. Tell the person which types, fields and checks are on, and what you left out.
