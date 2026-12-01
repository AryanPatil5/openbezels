import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env["CI"]),
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"] ? [["github"], ["html", { open: "never" }]] : "list",
  // One set of pictures for every system. Nothing in them depends on installed fonts.
  snapshotPathTemplate: "e2e/snapshots/{arg}{ext}",
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.0004, threshold: 0.2 } },
  use: { baseURL: "http://127.0.0.1:4173/openbezels/" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", testMatch: /site/, use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "pnpm --dir site build && pnpm --dir site exec vite preview --outDir dist --port 4173 --strictPort --host 127.0.0.1",
    url: "http://127.0.0.1:4173/openbezels/",
    reuseExistingServer: !process.env["CI"],
    timeout: 180_000,
  },
});
