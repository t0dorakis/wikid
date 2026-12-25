// Plants one mistake at a time in the program and checks that a test fails.
//
//   node tools/mutate.mjs [--workers 4] [--every 1] [--from 0] [module ...]
//
// A mistake that no test notices is printed. It shows a gap in the proofs, or code that makes no
// difference. `--every 10` tries only each tenth mistake, for a quick look.
import { spawn } from "node:child_process"
import { constants, cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { parseArgs } from "node:util"

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    workers: { type: "string", default: "4" },
    every: { type: "string", default: "1" },
    from: { type: "string", default: "0" },
  },
})
const root = join(import.meta.dirname, "..")

const SWAPS = [
  [/ == /g, " != "], [/ != /g, " == "], [/ < /g, " <= "], [/ <= /g, " < "], [/ > /g, " >= "], [/ >= /g, " > "],
  [/ && /g, " || "], [/ \|\| /g, " && "], [/ \+ /g, " - "], [/ - /g, " + "], [/ \+= /g, " -= "], [/ -= /g, " += "],
  [/ \* /g, " + "], [/ & /g, " | "], [/\btrue\b/g, "false"], [/\bfalse\b/g, "true"],
  [/\bis_none\(\)/g, "is_some()"], [/\bis_some\(\)/g, "is_none()"], [/(?<=[ (])!(?=[a-z(])/g, ""],
  [/\bstarts_with\(/g, "ends_with("], [/\bends_with\(/g, "starts_with("], [/\bnum\.min\(/g, "num.max("],
  [/\bcontinue\b/g, "break"], [/\bbreak\b/g, "continue"],
  // `x < 5` with `<=` is already the mistake `x < 6`.
  [/(?<![\w.]|< |>= )\d+(?![\w.])/g, (n) => String(Number(n) + 1)],
]
/** A line that only does something: a call, or an assignment to a name that exists. */
const STATEMENT = /^\s+(?!let |return|fail|provide|if |for |while |match )[\w.[\]]+(\(.*\)\??| [+-]?= .*)$/

/** `text` with the inside of strings, characters and comments blanked out, so that offsets stay. */
function code(text) {
  return text.replace(/\/\/.*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+'/g, (s) => s.replace(/[^\n]/g, "\u0000"))
}

function mistakesIn(file) {
  const text = readFileSync(join(root, "src", file), "utf8")
  const plain = code(text)
  const found = []
  for (const [pattern, to] of SWAPS) {
    for (const m of plain.matchAll(pattern)) {
      found.push({ at: m.index, length: m[0].length, to: typeof to === "string" ? to : to(m[0]) })
    }
  }
  let at = 0
  for (const line of plain.split("\n")) {
    if (STATEMENT.test(line)) found.push({ at, length: line.length, to: "" })
    at += line.length + 1
  }
  found.sort((a, b) => a.at - b.at)
  return found.map(({ at, length, to }) => {
    const start = text.lastIndexOf("\n", at - 1) + 1
    const end = text.indexOf("\n", at)
    const changed = text.slice(0, at) + to + text.slice(at + length)
    return {
      file,
      text: changed,
      line: text.slice(0, at).split("\n").length,
      before: text.slice(start, end).trim(),
      after: changed.slice(start, end - length + to.length).trim() || "(removed)",
    }
  })
}

/** Runs all tests, or only those in the namespace of `module`. */
function test(cwd, module) {
  return new Promise((resolve) => {
    const env = { ...process.env, BLOOD_TEST_TIMEOUT_MS: "20000" }
    const run = spawn("blood", ["test", "--fail-fast", ...(module ? ["-k", `wikid.${module}.`] : [])], { cwd, env })
    let out = ""
    run.stdout.on("data", (d) => (out += d))
    run.stderr.on("data", (d) => (out += d))
    run.on("close", (exit) => {
      if (exit === 0) return resolve("missed")
      resolve(/ failed=[1-9]/.test(out) ? "caught" : "invalid")
    })
  })
}

const modules = readdirSync(join(root, "src")).filter((f) => !f.startsWith(".") && f.endsWith(".blood") && !f.endsWith("_tests.blood") && f !== "unicode_tables.blood")
const chosen = positionals.length > 0 ? positionals.map((m) => `${m}.blood`) : modules
const mistakes = chosen.flatMap(mistakesIn).filter((_, i) => i % Number(values.every) === Number(values.from))
const counts = { caught: 0, missed: 0, invalid: 0 }

const home = mkdtempSync(join(tmpdir(), "wikid-mutate-"))
process.on("exit", () => rmSync(home, { recursive: true, force: true }))
process.on("SIGINT", () => process.exit(130))
process.on("SIGTERM", () => process.exit(143))

async function work(id) {
  const cwd = join(home, String(id))
  for (const part of ["src", ".blood", "package.blood", "package.lock", "schema.json", "skills"]) {
    cpSync(join(root, part), join(cwd, part), { recursive: true, mode: constants.COPYFILE_FICLONE, verbatimSymlinks: true })
  }
  if ((await test(cwd)) !== "missed") throw new Error("the tests must pass before a mistake is planted")
  for (let m = mistakes.shift(); m; m = mistakes.shift()) {
    const path = join(cwd, "src", m.file)
    const original = readFileSync(path, "utf8")
    writeFileSync(path, m.text)
    // Most mistakes fail the tests of their own module, and those run faster than all.
    const own = m.file.replace(".blood", "")
    let result = existsSync(join(cwd, "src", `${own}_tests.blood`)) ? await test(cwd, own) : "missed"
    if (result === "missed") result = await test(cwd)
    writeFileSync(path, original)
    counts[result] += 1
    if (result === "missed") console.log(`src/${m.file}:${m.line}\n  - ${m.before}\n  + ${m.after}`)
  }
}

console.error(`${mistakes.length} mistakes in ${chosen.length} modules`)
await Promise.all(Array.from({ length: Number(values.workers) }, (_, i) => work(i)))
console.log(`${counts.caught} caught, ${counts.missed} missed, ${counts.invalid} refused by the compiler`)
process.exitCode = counts.missed > 0 ? 1 : 0
