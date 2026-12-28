import { defineConfig } from "vitest/config"

export default defineConfig({
  test: { environment: "node", include: ["theme-engine/**/*.test.ts"], testTimeout: 120_000 },
})
