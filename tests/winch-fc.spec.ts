import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("winch").click();
  await page.getByTestId("winch-fc").click();
});

test("Defaults", async ({ page }) => {
  await expect(page.getByTestId("emachine[0].designation")).toContainText(
    "PM-55-LV-400-SH315-ACS-IP2x-CI-200-B3-IE4",
  );
  await expect(page.getByTestId("emachine[1].designation")).toContainText(
    "PM-90-LV-400-SH315-ACS-IP2x-CI-300-B3-IE4",
  );
  await page.getByTestId("emachine[0].<selected>").check();
  await expect(page.getByTestId("cable[0].designation")).toContainText(
    "CU-3x025-01kV",
  );
  await expect(page.getByTestId("fconverter[0].designation")).toContainText(
    "2Q-2L-400-90-IP2x-AC-W-6p",
  );
  await expect(page.getByTestId("emachine[0].price")).toContainText("61,013");
  await expect(page.getByTestId("emachine[0].weight")).toContainText(
    "1,682.99",
  );
  await expect(page.getByTestId("fconverter[0].price")).toContainText("5,356");
  await expect(page.getByTestId("fconverter[0].weight")).toContainText("46.86");
});

test("Range limits keep their decimals", async ({ page }) => {
  // the drum diameter goes from 0.1 to 1.8 m, not from 0 to 2
  await page.getByLabel("Drum diameter (empty), m:").fill("1.9");
  await expect(page.getByTestId("emptyDrumDiameter.<error>")).toContainText(
    "Enter a value from 0.1 to 1.8",
  );
});

test("A cable that loses everything gives a reason, not results", async ({
  page,
}) => {
  const values = encodeURIComponent(
    JSON.stringify([["cable", "length", 5000]]),
  );
  // the first page must be open before the next one is asked for
  await expect(page.getByTestId("emachine[0].designation")).toBeVisible();
  await page.goto(`/systems/winch-fc/?values=${values}`);
  await page.getByTestId("emachine[0].<selected>").check();
  await page.getByTestId("fconverter[0].<selected>").check();

  await expect(page.getByTestId("system.<problems>")).toContainText(
    "The results are not shown: The cable would lose 79.17 kW",
  );
  // every component is picked, but there is nothing to save or report
  await expect(page.getByTestId("progress-next")).toHaveText(
    "Change the inputs",
  );
  await expect(
    page.getByRole("button", { name: "Show report" }),
  ).toBeDisabled();
});
