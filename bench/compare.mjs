// Compares wikid with other Markdown search tools: node bench/compare.mjs CORPUS [RUNS]
//
// Make CORPUS with bench/corpus.mjs. Name the programs in environment variables; a tool without
// one is left out: WIKID, HYALO, OKQ, QMD, PLASMA_WIKI, RG. Every tool gets its own copy of
// the corpus and its own empty home folder. The tools take turns, so that noise hits all alike.
//
// first: no saved index yet. repeat: nothing changed. edited: one page changed since last time.
import { spawnSync } from "node:child_process"
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { performance } from "node:perf_hooks"

const [corpus, runs = "4"] = process.argv.slice(2)
if (!corpus) throw new Error("usage: node bench/compare.mjs CORPUS [RUNS]")
const QUERIES = ["rotation", "token rotation", "deploy pipeline timeout"]
const base = mkdtempSync(join(tmpdir(), "wikid-bench-"))
const { env } = process

// `search` lists the commands behind one up-to-date answer. `prepare` runs once, before "first".
// `saved` says which commands build the index that a repeated search can skip.
const TOOLS = [
  { name: "wikid", bin: env.WIKID, search: (q) => [["find", q, "--json"]] },
  { name: "hyalo", bin: env.HYALO, search: (q) => [["find", q, "--limit", "8", "--format", "json"]] },
  { name: "hyalo, saved index", bin: env.HYALO, build: [["create-index", "--format", "json"]], update: [["create-index", "--format", "json"]], search: (q) => [["find", q, "--index", "--limit", "8", "--format", "json"]] },
  { name: "okq", bin: env.OKQ, fresh: ["--reindex"], search: (q) => [["search", q, "--limit", "8", "--json"]] },
  { name: "qmd search", bin: env.QMD, build: [["collection", "add", ".", "--name", "bench"]], update: [["update"]], search: (q) => [["search", q, "-c", "bench", "-n", "8", "--json"]] },
  { name: "plasma-ai/wiki", bin: env.PLASMA_WIKI, build: [["init"]], search: (q) => [["search", q, "--limit", "8", "--json"]] },
  { name: "ripgrep (no ranking)", bin: env.RG, search: (q) => [["-i", "-t", "md", ...q.split(" ").flatMap((word) => ["-e", word]), "wiki"]] },
].filter((tool) => tool.bin)

const setUp = (tool, name) => {
  const dir = join(base, name)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(join(dir, "home"), { recursive: true })
  cpSync(resolve(corpus), join(dir, "repo"), { recursive: true })
  return { ...tool, cwd: join(dir, "repo"), home: join(dir, "home") }
}
const run = (tool, commands) => {
  const start = performance.now()
  let bytes = 0
  for (const args of commands) {
    const done = spawnSync(tool.bin, args, {
      cwd: tool.cwd,
      env: { ...env, HOME: tool.home, XDG_CACHE_HOME: join(tool.home, "cache"), OFFLINE_MODE: "true" },
      maxBuffer: 1 << 30,
    })
    if (done.status !== 0) throw new Error(`${tool.name} ${args.join(" ")}: ${done.stderr ?? done.error}`)
    bytes = done.stdout.length
  }
  return { ms: performance.now() - start, bytes }
}
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]
const cell = (list) => median(list).toFixed(median(list) < 100 ? 1 : 0)

const results = TOOLS.map((tool) => ({ tool, first: [], repeat: [], edited: [], bytes: 0 }))
for (let i = 0; i < 2; i++) {
  for (const r of results) {
    r.live = setUp(r.tool, `${results.indexOf(r)}`)
    const [search] = r.tool.search(QUERIES[0])
    r.first.push(run(r.live, [...(r.tool.build ?? []), [...search, ...(r.tool.fresh ?? [])]]).ms)
  }
}
for (let i = 0; i < Number(runs); i++) {
  for (const r of i % 2 ? results : [...results].reverse()) {
    for (const q of QUERIES) {
      const { ms, bytes } = run(r.live, r.tool.search(q))
      r.repeat.push(ms)
      r.bytes = Math.max(r.bytes, bytes)
    }
  }
}
for (let i = 0; i < 3; i++) {
  for (const r of results) {
    const folder = join(r.live.cwd, "wiki", "guides")
    appendFileSync(join(folder, readdirSync(folder)[10 + i]), "\nOne more line about token rotation.\n")
    r.edited.push(run(r.live, [...(r.tool.update ?? []), ...r.tool.search(QUERIES[1])]).ms)
  }
}
rmSync(base, { recursive: true, force: true })
console.log("| Tool | First search | Repeated search | After one edit |\n|---|---:|---:|---:|")
for (const r of results) console.log(`| ${r.tool.name} | ${cell(r.first)} ms | ${cell(r.repeat)} ms | ${cell(r.edited)} ms |`)
