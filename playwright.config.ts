import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

// Runs against a production build: call `npm run build` before `npm run test:e2e`.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: 0,
  // Each browser renders the heavy scroll pages with their large photos. With four of them side
  // by side an 8 GB laptop ran out of memory and tests failed at random (on the previous commit
  // too), so two run at a time; the limits still allow for slow page loads and frames.
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/de`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
