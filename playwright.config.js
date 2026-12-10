import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/ui",
  use: {
    baseURL: "http://127.0.0.1:5193/ecobox-dashboard/",
    browserName: "chromium",
    headless: true,
    launchOptions: { channel: "msedge" },
  },
  webServer: { command: "npm run dev -- --port 5193", url: "http://127.0.0.1:5193/ecobox-dashboard/", reuseExistingServer: true },
  workers: 1,
  reporter: "list",
});
