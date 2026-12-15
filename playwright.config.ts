import { defineConfig, devices } from "@playwright/test"
import { existsSync } from "node:fs"

// Test accounts for the signed-in tests (e2e/signed-in.spec.ts) live in .env.e2e, which git ignores.
if (existsSync(".env.e2e")) process.loadEnvFile(".env.e2e")

/**
 * Browser tests for the public site. They need the frontend (and backend) running:
 * locally `pnpm dev` in both projects; in CI the workflow starts them first.
 * Uses the installed Google Chrome (`channel: "chrome"`); in CI Playwright's Chromium is used.
 */
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: process.env.CI ? undefined : "chrome" } },
  ],
})
