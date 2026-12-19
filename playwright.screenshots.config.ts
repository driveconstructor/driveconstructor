import { defineConfig, devices } from "@playwright/test";

// Retakes the screenshots of the user's guide (content/docs/exercises):
//   npm run docs:screenshots
// It builds the app (with a placeholder feedback address, so the menu shows
// "Send feedback"), walks through the guide the way a student does and writes
// the pictures to content/docs/exercises/images/guide/. A step that no longer
// works (a button renamed or gone) fails, so the guide never shows a stale
// picture. CI runs the same steps on its build, as a check only.
export default defineConfig({
  testDir: "./docs-screenshots",
  // one browser, one step after another: later steps use saved systems
  workers: 1,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:3010",
    viewport: { width: 1280, height: 720 },
    locale: "en-US",
  },
  webServer: {
    // its own port, so a dev server on 3000 is never photographed instead
    command: "npx serve out -l 3010",
    url: "http://127.0.0.1:3010",
    reuseExistingServer: false,
  },
});
