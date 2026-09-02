import { existsSync, readFileSync } from "node:fs";

import { defineConfig, devices } from "@playwright/test";

/**
 * Load `.env.local` into the runner.
 *
 * `bun run` reads it automatically, but Playwright spawns its own workers and
 * they inherit nothing. Without this the service-role assertions fail with a
 * missing-key error that looks like a config problem rather than a test one.
 * Existing values win, so CI can override without editing a file.
 */
for (const file of [".env.local", ".env"]) {
  if (!existsSync(file)) continue;

  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!match) continue;

    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;

    process.env[key] = rawValue.replace(/^["']|["']$/g, "");
  }
}

/**
 * Three projects, because the rules that matter here differ by context:
 * desktop and mobile for layout, and a reduced-motion project so assertions
 * land on a resting frame rather than mid-animation.
 *
 * `webServer` builds and boots the app itself, against the local Supabase
 * stack — these tests exercise real RLS, not a mock.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    // Functional flows. The a11y sweep is excluded here on purpose: reveal
    // animations start near-transparent, and axe sampling a mid-animation
    // frame reports a contrast failure for colour that is about to be fine.
    {
      name: "desktop",
      testIgnore: /a11y\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      testIgnore: /a11y\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
    {
      // Where accessibility is asserted, because it is the only project with a
      // deterministic resting frame. `reducedMotion` is a context option, not
      // a top-level `use` key.
      name: "reduced-motion",
      testMatch: /a11y\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        contextOptions: { reducedMotion: "reduce" },
      },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "bun run build && bun run start",
        url: "http://localhost:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
