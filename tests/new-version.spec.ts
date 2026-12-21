import { expect, test } from "@playwright/test";

// /version.json as the site would serve it after an update, or before it
const serve = (build: string) => async (route: any) =>
  route.fulfill({ json: { build } });

test("a newer build on the site offers a reload", async ({ page }) => {
  await page.route("**/version.json", serve("9999-12-31T00:00:00.000Z"));
  await page.goto("/");
  const note = page.getByRole("status").filter({ hasText: "new version" });
  await expect(note).toBeVisible();

  // after the reload the page is the site's build: no note
  await page.unroute("**/version.json");
  await note.getByRole("button", { name: "Reload" }).click();
  await expect(page.getByRole("link", { name: "Textbook" })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(note).toHaveCount(0);
});

test("the same or an older build shows no note", async ({ page }) => {
  const version = await (await page.request.get("/version.json")).json();
  expect(version.build).toMatch(/^\d{4}-\d\d-\d\dT/);
  for (const build of [version.build, "2000-01-01T00:00:00.000Z"]) {
    await page.route("**/version.json", serve(build));
    const checked = page.waitForRequest("**/version.json");
    await page.goto("/");
    await checked;
    await page.waitForTimeout(500);
    await expect(page.getByText("new version")).toHaveCount(0);
    await page.unroute("**/version.json");
  }
});
