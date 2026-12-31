import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// The auth tests need the same Supabase values as the app. CI sets them in the workflow instead.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = Number(process.env.PORT ?? 3000);
// Point BASE_URL at a running app (e.g. a Vercel preview) to skip the local server.
const baseURL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", testIgnore: "**/auth/**", use: { ...devices["Desktop Chrome"] } },
    // Auth specs need local Supabase (`pnpm db:start`); the setup project waits until it is ready.
    { name: "auth-setup", testMatch: "**/auth/*.setup.ts" },
    {
      name: "chromium-auth",
      testMatch: "**/auth/**/*.spec.ts",
      dependencies: ["auth-setup"],
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  // Test the production build, as the Next.js docs recommend.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: isCI ? `pnpm start --port ${PORT}` : `pnpm build && pnpm start --port ${PORT}`,
        url: baseURL,
        reuseExistingServer: !isCI,
        timeout: 180_000,
      },
});
