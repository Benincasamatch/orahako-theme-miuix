import { mkdir, rm } from "node:fs/promises"
import { packPlugin } from "@orahako/cli"
import { ARTIFACTS_DIR, listPlugins } from "./plugins.mjs"

const requested = process.argv.slice(2).filter((argument) => argument !== "--")
if (requested.length > 1) {
  console.error("Usage: node scripts/build-plugins.mjs [plugin-id]")
  process.exit(1)
}

const plugins = await listPlugins()
if (plugins.length === 0) {
  console.error("No plugins found under plugins/")
  process.exit(1)
}

const selected = requested[0] ? plugins.filter((plugin) => plugin.id === requested[0]) : plugins
if (selected.length === 0) {
  console.error(`Unknown plugin: ${requested[0]}`)
  console.error(`Known plugins: ${plugins.map((plugin) => plugin.id).join(", ")}`)
  process.exit(1)
}

if (requested.length === 0) {
  await rm(ARTIFACTS_DIR, { recursive: true, force: true })
}
await mkdir(ARTIFACTS_DIR, { recursive: true })

for (const plugin of selected) {
  const result = await packPlugin(plugin.directory, plugin.artifact)
  console.log(
    JSON.stringify({
      id: plugin.id,
      version: plugin.version,
      artifact: plugin.artifact,
      size: result.size,
      sha256: result.sha256,
    })
  )
}
