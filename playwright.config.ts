import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

/* Tests run against the finished static build: `npm run build` first. */
const installed = "/usr/bin/google-chrome";
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://localhost:3210",
    viewport: { width: 1360, height: 900 },
    launchOptions: { executablePath: existsSync(installed) ? installed : undefined, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] },
  },
  webServer: { command: "npx serve out -l 3210", url: "http://localhost:3210/en/", reuseExistingServer: !process.env.CI },
});
