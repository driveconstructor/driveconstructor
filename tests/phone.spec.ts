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
