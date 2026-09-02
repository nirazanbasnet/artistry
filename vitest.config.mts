import { defineConfig } from "vitest/config";

/**
 * Unit layer: pure logic only.
 *
 * Anything that needs a browser, a database or a rendered page belongs in the
 * Playwright suite, which runs against a real build and real RLS. Duplicating
 * that here with mocks would only assert that the mocks work.
 */
export default defineConfig({
  resolve: {
    // Native `@/…` resolution from tsconfig; no plugin needed.
    tsconfigPaths: true,
    alias: { "server-only": new URL("./tests/unit/stubs/server-only.ts", import.meta.url).pathname },
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    env: {
      // The image mapper builds Storage URLs from this.
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    },
  },
});
