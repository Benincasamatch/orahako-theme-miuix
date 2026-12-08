import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: {
      "@miuix/core": fileURLToPath(new URL("./packages/miuix-core/src/index.ts", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    include: [
      "packages/miuix-core/tests/**/*.test.ts",
      "plugins/*/tests/**/*.test.{ts,tsx}",
    ],
    restoreMocks: true,
  },
})
