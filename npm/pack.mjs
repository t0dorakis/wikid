// Builds the npm packages: one small main package and one package per platform.
// Run: node npm/pack.mjs <output folder of build.sh> <output folder>
import fs from "node:fs"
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
  ["linux", "x64", [...blood, "musl.txt"]],
  ["linux", "arm64", [...blood, "musl.txt"]],
  ["win32", "x64", [...blood, "mingw-w64.txt"]],
]

fs.rmSync(out, { recursive: true, force: true })
main.optionalDependencies = {}
for (const [os, cpu, licenses] of platforms) {
  const file = os === "win32" ? "wikid.exe" : "wikid"
  const name = `${main.name}-${os}-${cpu}`
  const dir = path.join(out, `wikid-${os}-${cpu}`)
  fs.mkdirSync(dir, { recursive: true })
  fs.copyFileSync(path.join(programs, `${os}-${cpu}`, file), path.join(dir, file))
  fs.chmodSync(path.join(dir, file), 0o755)
  fs.copyFileSync(path.join(here, "../LICENSE"), path.join(dir, "LICENSE"))
  fs.mkdirSync(path.join(dir, "licenses"))
  for (const name of licenses) fs.copyFileSync(path.join(programs, "licenses", name), path.join(dir, "licenses", name))
  const { license, author, repository } = main
  const description = `The WikiD program for ${os} ${cpu}`
  write(dir, { name, version, description, license, author, repository, os: [os], cpu: [cpu], files: [file, "licenses"], preferUnplugged: true })
  main.optionalDependencies[name] = version
}

const dir = path.join(out, "wikid")
fs.cpSync(path.join(here, "wikid"), dir, { recursive: true })
for (const file of ["README.md", "LICENSE"]) fs.copyFileSync(path.join(here, "..", file), path.join(dir, file))
write(dir, main)

function write(dir, manifest) {
  fs.writeFileSync(path.join(dir, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`)
}
