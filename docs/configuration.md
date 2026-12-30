---
title: "Configuration"
type: doc
description: "Every rule about pages stands in wikid.config.json: page types, header fields, folders next to the code, and how strict each check is."
created: 2026-12-29
updated: 2026-12-29
---
# Configuration

`wikid init` writes our opinion into `wikid.config.json`. Change all of it. The program itself has no fixed page types, header fields or relations. A part that you leave out is off, and only the checks in `lint` have defaults.

```jsonc
{
  "$schema": "https://raw.githubusercontent.com/t0dorakis/wikid/main/schema.json",
  "version": 1,
  "wiki": { "root": "wiki", "index": "index.md" },
  "documents": ["README.md", "GLOSSARY.md"],       // files outside the wiki
  "fields": {                                       // the header of every page
    "title": { "type": "string", "required": true },
    "description": { "type": "string", "required": true, "maxLength": 200 },
    "team": { "type": "string", "values": ["web", "app"] }
  },
  "relations": ["supersedes", "related"],
  "pageTypes": {
    "runbook": {
      "folder": "runbooks",
      "alsoIn": ["services/*/runbooks"],            // pages that stay next to the code
      "fields": { "reviewed": { "type": "date", "required": true } }, // only for runbooks
      "requiredSections": ["Symptom", "Confirm", "Diagnosis", "Fix", "Verify"]
    }
  },
  "log": { "enabled": false },                     // an event log, on or off
  "lint": { "brokenWikilinks": "error", "unconnectedPages": "off" }
}
```

(The comments only explain this example. The real file is plain JSON.)

| Part | What you decide |
|---|---|
| `command` | How WikiD is called here, such as `pnpm exec wikid` |
| `wiki` | The folder, and whether there is an index and a schema page |
| `documents` | Which files outside the wiki count as knowledge |
| `fields` | Which header fields exist, their type, their allowed values, their default, their greatest length, and whether they are required |
| `relations` | Which typed links a page can declare |
| `pageTypes` | Which kinds of pages exist, with their folder, more folders next to the code, their own fields, required sections and a template |
| `log` | Whether there is an event log, and where |
| `artifacts` | Whether search covers working material and HTML pages |
| `find` | Which header field holds the sentence, and how many pages a search shows |
| `orient` | What an agent sees first |
| `lint` | Whether each check is `off`, a `warn` or an `error` |

[`schema.json`](../schema.json) describes every option, and editors use it for completion.

The setup guide has [recipes for common changes](../skills/wikid/references/setup.md#4-fit-the-configuration) and [more page types to copy](../skills/wikid/references/setup.md#more-page-types), such as specs, plans and research. An agent reads it with `wikid guide setup`.
