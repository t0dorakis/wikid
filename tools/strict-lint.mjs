// Fails on every finding in our own code: warnings, advice, dead code and complex functions.
// `blood lint` alone fails only on warnings. Advice about the libraries doesn't count.
import { spawnSync } from "node:child_process"
import { readdirSync, readFileSync } from "node:fs"

const MAX_COMPLEXITY = 20

/** Runs Blood and reads its JSON. `blood lint` exits with 1 when it has warnings. */
const blood = (...args) => {
  const { stdout, stderr, error } = spawnSync("blood", ["--json", ...args], { encoding: "utf8", maxBuffer: 1 << 28 })
  if (error) throw error
  const report = JSON.parse(stdout || "{}")
  if (report.ok === false || !stdout) throw new Error(`blood ${args.join(" ")}: ${report.message ?? stderr}`)
  return report
}

// One after the other, because Blood stops a command when another one starts in the same folder.
const lint = blood("lint", "--dead")
const map = blood("map", "src")

const ours = (name) => name.startsWith("wikid.")
const problems = [
  ...lint.findings
    .filter((f) => ours(f.def_name) || f.severity !== "advice")
    .map((f) => `${f.def_name}: ${f.rule}: ${f.message}. Fix: ${f.suggestion}`),
  ...lint.dead.dead
    .filter((d) => ours(d.name))
    .map((d) => `${d.file}:${d.line}: ${d.name} has no caller`),
  ...lint.dead.test_only
    .filter((d) => ours(d.name))
    .map((d) => `${d.file}:${d.line}: only tests use ${d.name}`),
]
if (map.modules.length === 0) throw new Error("Blood's report has no modules")
for (const module of map.modules) {
  // Also fails when a new version of Blood no longer reports the number.
  if (!(module.max_cc <= MAX_COMPLEXITY)) {
    problems.push(`${module.max_cc_name}: complexity ${module.max_cc}, the limit is ${MAX_COMPLEXITY}`)
  }
}
// A plain comment is either in a string, or a finding. `///` stays, because `blood map --docs` shows it.
const TOKENS = /"""[^]*?"""|r(#+)"[^]*?"\1|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\\n])+'|\/\/.*/g
for (const name of readdirSync("src")) {
  const text = readFileSync(`src/${name}`, "utf8")
  for (const { 0: token, index } of text.matchAll(TOKENS)) {
    if (!/^\/\/(?!\/)/.test(token) || token === "// x-release-please-version") continue
    const line = text.slice(0, index).split("\n").length
    problems.push(`src/${name}:${line}: remove the comment. Use a name, a test, or the \`///\` of the declaration`)
  }
}
// Blood can turn rules off in this file. We repair the code instead.
const exceptions = Object.keys(JSON.parse(readFileSync("blood-lint.json", "utf8"))).filter((k) => k !== "lexicon")
for (const key of exceptions) problems.push(`blood-lint.json: "${key}" makes an exception. Repair the code instead`)

for (const problem of problems) console.error(problem)
if (problems.length > 0) {
  console.error(`strict lint: ${problems.length} problems`)
  process.exit(1)
}
