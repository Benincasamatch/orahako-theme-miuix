import { readFile, readdir } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
export const PLUGINS_DIR = path.join(ROOT, "plugins")
export const ARTIFACTS_DIR = path.join(ROOT, "artifacts")

export async function listPlugins() {
  let entries
  try {
    entries = await readdir(PLUGINS_DIR, { withFileTypes: true })
  } catch {
    return []
  }

  const plugins = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const directory = path.join(PLUGINS_DIR, entry.name)
    let manifest
    try {
      manifest = JSON.parse(await readFile(path.join(directory, "manifest.json"), "utf8"))
    } catch {
      continue
    }
    if (typeof manifest.id !== "string" || manifest.id.length === 0) {
      throw new Error(`${entry.name}/manifest.json is missing a string id`)
    }
    if (typeof manifest.version !== "string" || manifest.version.length === 0) {
      throw new Error(`${manifest.id}/manifest.json is missing a string version`)
    }
    if (manifest.id.includes("/") || manifest.id.includes("\\")) {
      throw new Error(`Plugin id must not contain path separators: ${manifest.id}`)
    }
    plugins.push({
      id: manifest.id,
      version: manifest.version,
      directory,
      artifact: path.join(ARTIFACTS_DIR, `${manifest.id}-${manifest.version}.zip`),
      manifest,
    })
  }

  const ids = new Set()
  for (const plugin of plugins) {
    if (ids.has(plugin.id)) throw new Error(`Duplicate plugin id: ${plugin.id}`)
    ids.add(plugin.id)
  }

  plugins.sort((a, b) => a.id.localeCompare(b.id))
  return plugins
}

export function tagFor(plugin) {
  return `${plugin.id}@${plugin.version}`
}
