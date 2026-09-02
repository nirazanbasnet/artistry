/**
 * Verify the order confirmation email against a stand-in for Resend.
 *
 *   bun run test:email
 *
 * Boots the app with `RESEND_BASE_URL` pointed at a local server, so the test
 * can assert the exact request Resend would have received. Everything else in
 * the suite runs with the key unset, where sending is skipped and logged.
 */
import { spawn } from "node:child_process";

const PORT = 3000;

const app = spawn("bun", ["run", "start"], {
  env: {
    ...process.env,
    RESEND_API_KEY: "test-key",
    RESEND_BASE_URL: "http://127.0.0.1:54399",
    EMAIL_FROM: "Artistry <orders@artistrysalon.com.np>",
  },
  stdio: "ignore",
});

async function waitForApp() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      await fetch(`http://localhost:${PORT}/`);
      return true;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  return false;
}

const ready = await waitForApp();

if (!ready) {
  app.kill();
  console.error(`The app did not come up on :${PORT}. Run \`bun run build\` first.`);
  process.exit(1);
}

const tests = spawn(
  "bunx",
  ["playwright", "test", "--project=desktop", "email.spec.ts"],
  {
    env: {
      ...process.env,
      E2E_EMAIL: "1",
      E2E_BASE_URL: `http://localhost:${PORT}`,
    },
    stdio: "inherit",
  },
);

tests.on("exit", (code) => {
  app.kill();
  process.exit(code ?? 1);
});
