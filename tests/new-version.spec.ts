import { expect, Route, test } from "@playwright/test";

const NEWER = "9999-12-31T00:00:00.000Z";

// /version.json as the site would serve it after an update, or before it
const serve = (build: string) => (route: Route) =>
  route.fulfill({ json: { build } });

const note = (page: import("@playwright/test").Page) =>
  page.getByRole("status").filter({ hasText: "new version" });

test("a newer build on the site offers a reload", async ({ page }) => {
  await page.route("**/version.json", serve(NEWER));
  await page.goto("/");
  await expect(note(page)).toBeVisible();

  // after the reload the page is the site's build: no note
  await page.unroute("**/version.json");
  await note(page).getByRole("button", { name: "Reload" }).click();
  await expect(page.getByRole("link", { name: "Textbook" })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(note(page)).toHaveCount(0);
});

test("the note shows in the textbook too", async ({ page }) => {
  await page.route("**/version.json", serve(NEWER));
  await page.goto("/docs/textbook/");
  await expect(note(page)).toBeVisible();
});

test("an old page after Reload, or Close, waits for the next update", async ({
  page,
}) => {
  // GitHub still serves the old page: the reload brings it back
  await page.route("**/version.json", serve(NEWER));
  await page.goto("/");
  // listen before the reload: it can ask for version.json before it is done
  let checked = page.waitForRequest("**/version.json");
  await note(page).getByRole("button", { name: "Reload" }).click();
  await checked;
  await page.waitForTimeout(500);
  await expect(note(page)).toHaveCount(0);

  // the next update shows it again, and Close hides it
  await page.unroute("**/version.json");
  await page.route("**/version.json", serve("9999-12-31T00:00:01.000Z"));
  await page.reload();
  await expect(note(page)).toBeVisible();
  await note(page).getByRole("button", { name: "Close" }).click();
  await expect(note(page)).toHaveCount(0);
  checked = page.waitForRequest("**/version.json");
  await page.reload();
  await checked;
  await page.waitForTimeout(500);
  await expect(note(page)).toHaveCount(0);
});

test("the page's own build shows no note, nor an older one", async ({
  page,
}) => {
  // the real /version.json: the build the page itself comes from
  const checked = page.waitForRequest("**/version.json");
  await page.goto("/");
  await checked;
  await page.waitForTimeout(500);
  await expect(page.getByText("new version")).toHaveCount(0);

  await page.route("**/version.json", serve("2000-01-01T00:00:00.000Z"));
  const again = page.waitForRequest("**/version.json");
  await page.goto("/");
  await again;
  await page.waitForTimeout(500);
  await expect(page.getByText("new version")).toHaveCount(0);
});
