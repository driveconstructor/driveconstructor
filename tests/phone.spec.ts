import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("On a phone the navigation icons have short labels", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation");
  for (const label of ["Home", "Textbook", "Exercises", "My systems"]) {
    await expect(nav.getByRole("link", { name: label })).toBeVisible();
    await expect(nav.getByText(label, { exact: true })).toBeVisible();
  }
  // the full name is left for wider screens
  await expect(nav.getByText("DriveConstructor", { exact: true })).toBeHidden();
});

test("On a phone the page's own action starts at the left", async ({
  page,
}) => {
  await page.goto("/applications/pump/");
  await page.getByTestId("pump-fc").click();
  const left = async (name: string) =>
    (await page.getByRole("button", { name }).boundingBox())?.x;
  // the bar wraps; Show report starts its line where Copy link starts its
  await expect(page.getByRole("button", { name: "Show report" })).toBeVisible();
  expect(await left("Show report")).toBe(await left("Copy link"));
});

test("Home pictures stay square on a tablet", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 1000 });
  await page.goto("/");
  const box = await page.getByRole("img", { name: "pump" }).boundingBox();
  expect(Math.round(box!.width)).toBe(Math.round(box!.height));
});
