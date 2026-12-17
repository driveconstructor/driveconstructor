import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("pump").click();
  await page.getByTestId("pump-fc-tr").click();

  await expect(page.getByRole("main")).toContainText(
    "Drive train with voltage step down",
  );
});

test("Defaults", async ({ page }) => {});

test("Change voltage", async ({ page }) => {});

test("Tappings", async ({ page }) => {
  await page.getByTestId("trafo.<icon>").click();
  await page.getByRole("button", { name: "Advanced parameters" }).click();
  const ratio = page.getByLabel("Transformation ratio:");
  await expect(ratio).toHaveValue("8.9");

  await page.getByLabel("Tappings:").selectOption("+5%");
  await expect(ratio).toHaveValue("9.35");

  // the tapping is kept when another input changes
  await page.getByLabel("Dry or oil-immersed:").selectOption("oil-immersed");
  await expect(page.getByLabel("Tappings:")).toHaveValue("0.05");
  await expect(ratio).toHaveValue("9.35");

  await page.getByLabel("Tappings:").selectOption("-2.5%");
  await expect(ratio).toHaveValue("8.68");
});
