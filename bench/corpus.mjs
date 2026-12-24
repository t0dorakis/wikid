// Writes a made-up wiki for benchmarks: node bench/corpus.mjs DIR [PAGES]
//
// The same arguments always write the same files. Words follow Zipf's law, as in real text.
// Page sizes spread widely, with a mean near 12 KB.
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const [dir, count = "1200"] = process.argv.slice(2)
if (!dir) throw new Error("usage: node bench/corpus.mjs DIR [PAGES]")

let state = 0x2f6e2b1
const random = () => {
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (list) => list[Math.floor(random() * list.length)]

const TERMS =
  "the of to and in a is for on with that as by it are be from this page service request token cache deploy runtime session user queue worker index search result error retry timeout schema database migration release build test review branch merge pipeline container network storage bucket region cost budget alert metric trace log dashboard login password permission role policy secret key rotation backup restore incident owner team decision plan research guide example link source status update version package module interface library framework browser mobile layout component theme color font image video article editor reader search ranking snippet query filter sort page limit offset memory thread process signal lock race order event stream batch window schedule trigger webhook notification email message chat channel meeting agenda note summary draft archive history audit report export import format parser compiler language type function argument default option flag command shell script tool agent prompt model answer context evaluation fixture coverage latency throughput bottleneck profile sample allocation garbage collector pointer buffer string number date zone locale translation umlaut Größe Übersicht Prüfung Änderung".split(
    " ",
  )
const PARTS = "ba be bi co da de di el en fa fi ga ge ha in ka ke la le li lo ma me mi mo na ne ni no or pa pe ra re ri ro sa se si so ta te ti to tra tri ul un va ve vi vo za".split(" ")
const words = [...new Set(TERMS)]
const known = new Set(words)
while (words.length < 30000) {
  const word = Array.from({ length: 2 + Math.floor(random() * 3) }, () => pick(PARTS)).join("")
  if (!known.has(word)) {
    known.add(word)
    words.push(word)
  }
}
const word = () => words[Math.min(words.length - 1, Math.floor(words.length ** random() - 1))]
const capital = (text) => text[0].toUpperCase() + text.slice(1)

const sentence = () => {
  const out = Array.from({ length: 6 + Math.floor(random() * 14) }, () => {
    const roll = random()
    if (roll < 0.02) return "`" + word() + "_" + word() + "`"
    if (roll < 0.03) return `**${word()}**`
    return word()
  })
  return capital(out.join(" ")) + "."
}
const paragraph = () => Array.from({ length: 1 + Math.floor(random() * 5) }, sentence).join(" ")
const title = () => capital(Array.from({ length: 2 + Math.floor(random() * 4) }, word).join(" "))

const FOLDERS = { concept: "concepts", decision: "decisions", guide: "guides", research: "research" }
const kinds = Object.keys(FOLDERS)
const slugs = []
for (const folder of [...Object.values(FOLDERS), "log", "threads", "visualizations"]) {
  mkdirSync(join(dir, "wiki", folder), { recursive: true })
}
for (let i = 0; i < Number(count); i++) {
  const kind = kinds[i % kinds.length]
  const date = `2026-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`
  const name = title()
  const tail = `${date}-${name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-")}-${i}`
  const related = slugs.length > 0 ? `[${pick(slugs)}]` : "[]"
  const size = Math.min(400_000, 9000 * Math.exp(0.85 * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())))
  let body = `# ${name}\n\n`
  while (body.length < size) {
    const roll = random()
    if (roll < 0.15) body += `## ${title()}\n\n`
    else if (roll < 0.3) body += Array.from({ length: 4 }, () => `- ${sentence()}\n`).join("") + "\n"
    else if (roll < 0.35) body += "```sh\n" + `${word()} --${word()} ${word()}\n` + "```\n\n"
    else if (roll < 0.45 && slugs.length > 0) body += `See [${word()}](../${pick(slugs)}.md). ${paragraph()}\n\n`
    else body += `${paragraph()}\n\n`
  }
  slugs.push(`${FOLDERS[kind]}/${tail}`)
  writeFileSync(
    join(dir, "wiki", FOLDERS[kind], `${tail}.md`),
    `---\ntitle: "${name}"\ntype: ${kind}\ncreated: ${date}\nupdated: ${date}\nstatus: ${pick(["draft", "active", "archived"])}\nimmutable: false\nrelations:\n  related: ${related}\nsources: []\n---\n${body}`,
  )
}
const folder = (name, datePrefix) => ({ folder: FOLDERS[name], datePrefix, sourceList: { scaffold: true, required: false } })
const config = {
  version: 1,
  repository: { name: "bench", displayName: "Benchmark wiki" },
  wiki: { root: "wiki", schema: "SCHEMA.md", index: "index.md" },
  repositoryContracts: [],
  pageTypes: Object.fromEntries(kinds.map((kind) => [kind, folder(kind, true)])),
  chronology: { enabled: true, path: "log", vocabulary: { "@context": { "@vocab": "https://schema.org/" }, "@type": "Action" } },
  artifacts: { threads: "threads", visualizations: "visualizations" },
  orient: { sections: [{ id: "decisions", pageType: "decision", limit: 5 }], includeArtifacts: true },
}
writeFileSync(join(dir, "wikid.config.json"), JSON.stringify(config, null, 2) + "\n")
writeFileSync(join(dir, "wiki", "SCHEMA.md"), "# Wiki Schema\n\nMade-up pages for benchmarks.\n")
writeFileSync(
  join(dir, "wiki", "index.md"),
  `# Benchmark wiki\n\n## Directories\n\n${[...Object.values(FOLDERS), "log", "threads", "visualizations"].sort().map((name) => `- [${name}/](${name}/)`).join("\n")}\n\n## Root files\n\n- [SCHEMA.md](SCHEMA.md)\n`,
)
