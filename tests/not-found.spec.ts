import { expect, test } from "@playwright/test";

// a link to a system this browser does not have: deleted, an old bookmark,
// or saved on another computer
for (const path of ["/systems/pump-fc/", "/systems/pump-fc/report/"]) {
  test(`${path} with an unknown id explains and offers a way on`, async ({
    page,
  }) => {
    await page.goto(`${path}?id=no-such-system`);
    const notFound = page.getByTestId("system-not-found");
    await expect(notFound).toContainText("This system is not in this browser");
    await expect(
      notFound.getByRole("link", { name: "My systems" }),
    ).toBeVisible();

    await notFound.getByRole("link", { name: "New system" }).click();
    await expect(page.getByTestId("system-name")).toHaveText("Unsaved draft");
    await expect(page).toHaveURL(/id=draft_pump-fc/);
  });
}

test("An unknown id offers the student's own draft, not a new one", async ({
  page,
}) => {
  await page.goto("/applications/pump/");
  await page.getByTestId("pump-fc").click();
  await page.getByTestId("fconverter[0].<selected>").check();

  await page.goto("/systems/pump-fc/?id=no-such-system");
  await page.getByRole("link", { name: "Open your draft" }).click();
  // the draft keeps its pick
  await expect(page.getByTestId("fconverter[0].<selected>")).toBeChecked();
});

test("A discarded draft's address starts a fresh draft", async ({ page }) => {
  await page.goto("/systems/pump-fc/?id=draft_pump-fc");
  await expect(page.getByTestId("system-name")).toHaveText("Unsaved draft");
});
