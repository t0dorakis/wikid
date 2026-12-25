// Installs the packed packages in an empty project, as a user would, and runs the program.
// Run: node npm/test-install.mjs <output folder of pack.mjs>
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"

const packages = resolve(process.argv[2] ?? "")
const files = readdirSync(packages)
const version = files.map((file) => /^t0dorakis-wikid-(\d.*)\.tgz$/.exec(file)?.[1]).find(Boolean)
assert(version, `no main package in ${packages}`)
const project = mkdtempSync(join(tmpdir(), "wikid-install-"))

/** Runs a command that npm installed, or npm itself. Windows starts both through a shell. */
function run(command, args, cwd = project) {
  const done = spawnSync(command, args, { cwd, encoding: "utf8", shell: process.platform === "win32" })
  if (done.error) throw done.error
  return done
}

function succeed(command, args, cwd) {
  const done = run(command, args, cwd)
  assert.equal(done.status, 0, `${command} ${args.join(" ")}\n${done.stdout}${done.stderr}`)
  return done.stdout
}

writeFileSync(join(project, "package.json"), '{"private":true}\n')
const platform = `t0dorakis-wikid-${process.platform}-${process.arch}-${version}.tgz`
succeed("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", join(packages, `t0dorakis-wikid-${version}.tgz`), join(packages, platform)])

const wikid = join(project, "node_modules/.bin/wikid")
const repo = join(project, "repo")
mkdirSync(repo)
assert.match(succeed(wikid, ["--version"], repo), new RegExp(version.replaceAll(".", "\\.")))
succeed(wikid, ["init"], repo)
assert.match(succeed(wikid, ["guide"], repo), /^# WikiD\n/)
assert(existsSync(join(project, "node_modules/@t0dorakis/wikid/skills/wikid/SKILL.md")))
succeed(wikid, ["lint"], repo)
assert.equal(typeof JSON.parse(succeed(wikid, ["find", "wiki", "--json"], repo)).totalMatches, "number")
assert.equal(run(wikid, ["read", "nope"], repo).status, 64)
console.log(`WikiD ${version} works on ${process.platform} ${process.arch}`)
