// Packs one npm package for each program that build.sh made, and the small main package.
// Run: node npm/pack.mjs <output folder of build.sh> <output folder>
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const [programs, out] = process.argv.slice(2)
if (!programs || !out) throw new Error("usage: node npm/pack.mjs <output folder of build.sh> <output folder>")

const here = import.meta.dirname
const main = JSON.parse(fs.readFileSync(path.join(here, "wikid/package.json"), "utf8"))
const version = /version: "(.+)"/.exec(fs.readFileSync(path.join(here, "../package.blood"), "utf8"))?.[1]
if (version !== main.version) throw new Error(`package.blood has version ${version}, package.json has ${main.version}`)

// The Linux programs are static, so one per processor serves every distribution.
const blood = ["blood.txt", "blood-third-party.md", "unicode.txt"]
const platforms = [
  ["darwin", "arm64", blood],
  ["darwin", "x64", blood],
  ["linux", "x64", [...blood, "musl.txt"]],
  ["linux", "arm64", [...blood, "musl.txt"]],
  ["win32", "x64", [...blood, "mingw-w64.txt"]],
]

fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })
const work = fs.mkdtempSync(path.join(os.tmpdir(), "wikid-pack-"))
process.on("exit", () => fs.rmSync(work, { recursive: true, force: true }))

main.optionalDependencies = {}
for (const [system, cpu, licenses] of platforms) {
  const file = system === "win32" ? "wikid.exe" : "wikid"
  const name = `${main.name}-${system}-${cpu}`
  main.optionalDependencies[name] = version
  const program = path.join(programs, `${system}-${cpu}`, file)
  if (!fs.existsSync(program)) continue
  const dir = path.join(work, `${system}-${cpu}`)
  fs.mkdirSync(dir)
  fs.copyFileSync(program, path.join(dir, file))
  fs.chmodSync(path.join(dir, file), 0o755)
  fs.copyFileSync(path.join(here, "../LICENSE"), path.join(dir, "LICENSE"))
  fs.mkdirSync(path.join(dir, "licenses"))
  for (const name of licenses) fs.copyFileSync(path.join(programs, "licenses", name), path.join(dir, "licenses", name))
  const { license, author, repository } = main
  const description = `The WikiD program for ${system} ${cpu}`
  pack(dir, { name, version, description, license, author, repository, os: [system], cpu: [cpu], files: [file, "licenses"], preferUnplugged: true })
}

const dir = path.join(work, "wikid")
fs.cpSync(path.join(here, "wikid"), dir, { recursive: true })
for (const file of ["README.md", "LICENSE"]) fs.copyFileSync(path.join(here, "..", file), path.join(dir, file))
fs.cpSync(path.join(here, "../skills"), path.join(dir, "skills"), { recursive: true })
pack(dir, main)

function pack(dir, manifest) {
  fs.writeFileSync(path.join(dir, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`)
  const done = spawnSync("npm", ["pack", "--ignore-scripts", "--pack-destination", path.resolve(out)], { cwd: dir, stdio: ["ignore", "inherit", "ignore"] })
  if (done.error ?? done.status) throw done.error ?? new Error(`npm pack failed for ${manifest.name}`)
}
