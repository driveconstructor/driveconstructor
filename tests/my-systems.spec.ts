import { expect, Page, test } from "@playwright/test";
import fs from "fs";
import path from "path";

const fixture = path.join(__dirname, "test.my-systems.json");

// an import file built from the fixture
function importFile(content: unknown) {
  return {
    name: "import.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(content)),
  };
}

// answers the in-page dialog with its main button, after typing a name
async function confirmDialog(page: Page, name?: string) {
  const dialog = page.getByTestId("dialog");
  if (name != null) {
    await dialog.getByTestId("dialog-name").fill(name);
  }
  await dialog.getByTestId("dialog-confirm").click();
  await expect(dialog).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());

  await page.getByTestId("pump").click();
  await page.getByTestId("pump-fc").click();
});

test("A saved system with an input error: Rename works, Duplicate waits", async ({
  page,
}) => {
  await page.getByTestId("fconverter[0].<selected>").check();
  await page.getByTestId("save").click();
  await confirmDialog(page);
  await expect(page.getByTestId("system-name")).toContainText(
    "New pump system",
  );
  await page.getByLabel("Head, m:").fill("5000");
  // Rename is the only way to rename a saved system, so it stays enabled
  await expect(page.getByTestId("save")).toBeEnabled();
  await expect(page.getByTestId("duplicate")).toBeDisabled();
  await page
    .getByRole("button", { name: "Restore the last valid value" })
    .click();
  await expect(page.getByTestId("duplicate")).toBeEnabled();
});

test("New system starts a draft from a saved system", async ({ page }) => {
  await page.getByTestId("fconverter[0].<selected>").check();
  await page.getByTestId("save").click();
  await confirmDialog(page);
  await expect(page.getByTestId("system-name")).toContainText(
    "New pump system",
  );
  await page.getByRole("button", { name: "New system" }).click();
  await expect(page).toHaveURL(/id=draft_pump-fc/);
  await expect(page.getByTestId("system-name")).toContainText("Unsaved draft");
  // the saved system is still there
  await page.getByRole("link", { name: "My systems" }).click();
  await expect(page.getByTestId("system[0].<name>")).toContainText(
    "New pump system",
  );
});

test("An incomplete report says what is missing", async ({ page }) => {
  await expect(page.getByTestId("system-name")).toContainText("Unsaved draft");
  await page.goto(
    page.url().replace("/systems/pump-fc/", "/systems/pump-fc/report/"),
  );
  await expect(page.getByTestId("report-incomplete")).toContainText(
    "Pick a frequency converter",
  );
  await page.getByTestId("report-missing.fconverter").click();
  // the link opens the inputs scrolled to the converter candidates
  await expect(page.getByTestId("fconverter[0].<selected>")).toBeInViewport();
  await expect(
    page.getByRole("button", { name: "Print or save as PDF" }),
  ).toHaveCount(0);
});

test("Report and save", async ({ page }) => {
  await expect(page.getByTestId("system-name")).toContainText("Unsaved draft");
  // a draft is saved before it can be duplicated
  await expect(page.getByTestId("duplicate")).toBeDisabled();
  await page.getByTestId("fconverter[0].<selected>").check();
  await page.getByTestId("save").click();
  await confirmDialog(page);
  await expect(page.getByTestId("system-name")).toContainText(
    "New pump system",
  );
  await page.getByRole("button", { name: "Show report" }).click();
  await expect(page.getByTestId("price")).toContainText("37,892");
  await expect(page.getByTestId("efficiency100")).toContainText("94.26");
  await expect(page.getByTestId("efficiency75")).toContainText("94.14");
  await expect(page.getByTestId("efficiency50")).toContainText("92.37");
  await expect(page.getByTestId("efficiency25")).toContainText("87.1");
  await expect(page.getByTestId("volume")).toContainText("0.4413");
  await expect(page.getByTestId("footprint")).toContainText("0.7911");
  await expect(page.getByTestId("weight")).toContainText("1,044.64");
  await expect(page.getByTestId("thdU")).toContainText("N/A");
  await expect(page.getByTestId("thdI")).toContainText("N/A");
  await expect(page.getByTestId("emachine[designation]")).toContainText(
    "IM-132-LV-400-SH280-ACS-IP2x-CI-1500-B3-IE4",
  );
  await expect(page.getByTestId("cable[designation]")).toContainText(
    "CU-3x150-01kV",
  );
  await expect(page.getByTestId("fconverter[designation]")).toContainText(
    "2Q-2L-400-160-IP2x-AC-W-6p",
  );
  await expect(page.locator("canvas")).toBeVisible();
  // the inputs, under the schema's names and the options' own labels
  await expect(page.getByTestId("input.pump[head]")).toHaveText("200");
  await expect(page.getByTestId("input.emachine[cooling]")).toHaveText(
    "self-ventilation",
  );
  await expect(page.getByTestId("input.emachine[ratedPower]")).toHaveText(
    "any",
  );
  await expect(page.getByTestId("report-date")).toContainText("Last changed");
  await expect(
    page.getByRole("button", { name: "Print or save as PDF" }),
  ).toBeVisible();
  // on paper the system's name stays, the buttons go
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("system-name")).toBeVisible();
  await expect(page.getByTestId("go-back-link")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.getByTestId("go-back-link").click();
  await page.getByTestId("fconverter[1].label.<selected>").click();
  // the copy opens, ready to change
  await page.getByTestId("duplicate").click();
  await confirmDialog(page);
  await expect(page.getByTestId("system-name")).toContainText(
    "New pump system copy",
  );
  await page.getByRole("link", { name: "My systems" }).click();
  await expect(page.getByTestId("system[0].<name>")).toContainText(
    "New pump system copy",
  );
  await expect(page.getByTestId("system[1].<name>")).toContainText(
    "New pump system",
  );
  await expect(page.getByTestId("system[0][price]")).toContainText("42,089");
  await page.getByTestId("system[1].<name>").click();
  await page.getByTestId("fconverter[0].<selected>").check();
  await page.getByRole("link", { name: "My systems" }).click();
  await expect(page.getByTestId("system[0][price]")).toContainText("37,892");
  await expect(page.getByTestId("system[1][price]")).toContainText("42,089");
  await page.getByTestId("system[0].<select>").check();
  await page.getByTestId("system[1].<select>").check();
  await expect(page.getByRole("main")).toContainText(
    "Parameter selection (minimum 3)",
  );
});

test("Export and delete", async ({ page }) => {
  await page.getByRole("link", { name: "My systems" }).click();
  await page
    .getByTitle("Import")
    .setInputFiles([path.join(__dirname, "test.my-systems.json")]);

  await expect(page.getByTestId("system[0].<name>")).toContainText(
    "Test pump system 1",
  );
  await expect(page.getByTestId("system[0][price]")).toContainText("37,892");
  await page.getByTestId("system[0].<name>").click();
  await page.getByTestId("duplicate").click();
  await confirmDialog(page);
  await page.getByRole("link", { name: "My systems" }).click();
  await expect(page.getByTestId("system[0].<name>")).toContainText(
    "Test pump system 1 copy",
  );
  await page.reload();
  await expect(page.getByTestId("system[0].<name>")).toContainText(
    "Test pump system 1 copy",
  );
  await page.getByTestId("system[0].<select>").check();
  await page.getByTestId("system[1].<select>").check();
  await expect(page.getByText("Parameter selection (minimum 3)")).toBeVisible();

  await page.getByRole("button", { name: "Deselect all" }).click();
  await expect(
    page.getByText("Select 2 and more systems to compare..."),
  ).toBeVisible();

  await page.getByTestId("system[1].<select>").check();
  await expect(
    page.getByText("Select 2 and more systems to compare..."),
  ).toBeVisible();

  await page.getByRole("button", { name: "Delete selected" }).click();
  await confirmDialog(page);

  await expect(page.getByTestId("system[0].<name>")).toContainText(
    "Test pump system 1",
  );
  await page.reload();
  await expect(page.getByTestId("system[0].<name>")).toContainText(
    "Test pump system 1",
  );
});

test("Parameter selection keeps at least 3", async ({ page }) => {
  await page.getByRole("link", { name: "My systems" }).click();
  const [system] = JSON.parse(fs.readFileSync(fixture, "utf8"));
  await page
    .getByTitle("Import")
    .setInputFiles(
      importFile(["a", "b", "c"].map((id) => ({ ...system, id, name: id }))),
    );
  await page.getByTestId("system[0].<select>").check();
  await page.getByTestId("system[1].<select>").check();

  const params = page
    .locator("div.flow", { hasText: "Parameter selection" })
    .getByRole("checkbox");
  const total = await params.count();
  for (let i = 0; i < total; i++) {
    await params.nth(i).click();
  }
  await expect(params.and(page.locator(":checked"))).toHaveCount(3);

  // a new selection starts with every parameter checked again
  await page.getByTestId("system[2].<select>").check();
  await expect(params.and(page.locator(":checked"))).toHaveCount(total);
});

test("Compare with a selected system without results", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const [system] = JSON.parse(fs.readFileSync(fixture, "utf8"));
  await page.getByRole("link", { name: "My systems" }).click();
  await page.getByTitle("Import").setInputFiles(
    importFile([
      { ...system, id: "a" },
      { ...system, id: "b" },
      { ...system, id: "c", params: null },
    ]),
  );

  await page.getByRole("button", { name: "Select all" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  expect(errors).toEqual([]);
});

test("The comparison table shows the values of each system", async ({
  page,
}) => {
  const [system] = JSON.parse(fs.readFileSync(fixture, "utf8"));
  await page.getByRole("link", { name: "My systems" }).click();
  await page.getByTitle("Import").setInputFiles(
    importFile([
      // the newer system is listed, and compared, first
      { ...system, id: "a", name: "P-2", timeUpdated: system.timeUpdated + 2 },
      {
        ...system,
        id: "b",
        name: "P-3",
        timeUpdated: system.timeUpdated + 1,
        params: { ...system.params, price: 41210, efficiency100: 92.1 },
      },
    ]),
  );
  await page.getByRole("button", { name: "Select all" }).click();

  const price = (i: number) => page.getByTestId(`comparison[${i}].price`);
  const efficiency = (i: number) =>
    page.getByTestId(`comparison[${i}].efficiency100`);
  // the values of each system, without differences or ratings
  await expect(price(0)).toHaveText("37,892");
  await expect(price(1)).toHaveText("41,210");
  await expect(efficiency(1)).toHaveText("92.1");

  await expect(
    page.getByRole("button", { name: "Print or save as PDF" }),
  ).toBeVisible();
});

test("Export saves the ticked systems, or all, to a dated file", async ({
  page,
}) => {
  const [system] = JSON.parse(fs.readFileSync(fixture, "utf8"));
  await page.getByRole("link", { name: "My systems" }).click();
  await page.getByTitle("Import").setInputFiles(
    importFile([
      { ...system, id: "a", name: "A" },
      { ...system, id: "b", name: "B" },
      { ...system, id: "c", name: "C" },
    ]),
  );

  async function exported() {
    const download = page.waitForEvent("download");
    await page.getByTestId("export").click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(
      /^dc-systems-\d{4}-\d{2}-\d{2}\.json$/,
    );
    const content = fs.readFileSync(await file.path(), "utf8");
    return JSON.parse(content)
      .map((s: { id: string }) => s.id)
      .sort();
  }

  await expect(page.getByTestId("export")).toHaveText("Export all");
  expect(await exported()).toEqual(["a", "b", "c"]);

  await page.getByTestId("system[0].<select>").check();
  await page.getByTestId("system[1].<select>").check();
  await expect(page.getByTestId("export")).toHaveText("Export 2 selected");
  expect(await exported()).toHaveLength(2);
});

test("Undo after an import of the deleted system keeps one copy", async ({
  page,
}) => {
  await page.getByRole("link", { name: "My systems" }).click();
  await page.getByTitle("Import").setInputFiles([fixture]);
  await page.getByTestId("system[0].<select>").check();
  await page.getByRole("button", { name: "Delete selected" }).click();
  await confirmDialog(page);

  await page.getByTitle("Import").setInputFiles([fixture]);
  await page.getByRole("button", { name: "Undo" }).click();

  await expect(page.getByTestId("system[0].<name>")).toHaveCount(1);
  await expect(page.getByTestId("system[1].<name>")).toHaveCount(0);
});

test("Go to comparison scrolls to the comparison", async ({ page }) => {
  const [system] = JSON.parse(fs.readFileSync(fixture, "utf8"));
  await page.getByRole("link", { name: "My systems" }).click();
  // enough systems to push the comparison below the fold
  await page
    .getByTitle("Import")
    .setInputFiles(
      importFile([1, 2, 3, 4, 5, 6].map((i) => ({ ...system, id: `s${i}` }))),
    );
  const heading = page.getByRole("heading", { name: "Comparison" });
  await expect(heading).not.toBeInViewport();

  // nothing to go to before 2 systems are ticked
  await expect(
    page.getByRole("button", { name: "Go to comparison" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Select all" }).click();
  await expect(heading).not.toBeInViewport();
  await page.getByRole("link", { name: "Go to comparison" }).click();
  await expect(heading).toBeInViewport();
});

test("Import rejects an invalid file", async ({ page }) => {
  await page.getByRole("link", { name: "My systems" }).click();
  await page.getByTitle("Import").setInputFiles(importFile({ not: "a list" }));

  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(
    "The file does not contain systems exported from DriveConstructor.",
  );
  await dialog.getByRole("button", { name: "OK" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByTestId("system[0].<name>")).toHaveCount(0);
});

test("A saved draft is no longer listed as unsaved", async ({ page }) => {
  await page.getByTestId("fconverter[0].<selected>").check();
  await page.getByTestId("save").click();
  await confirmDialog(page);
  await expect(page.getByTestId("system-name")).toContainText(
    "New pump system",
  );
  await page.getByRole("link", { name: "My systems" }).click();
  await expect(page.getByTestId("system[0].<name>")).toContainText(
    "New pump system",
  );
  await expect(page.getByText("Unsaved drafts")).toHaveCount(0);
});

test("A link with values asks before replacing a draft", async ({ page }) => {
  await page.getByTestId("fconverter[0].<selected>").check();
  await expect(page.getByTestId("progress-done")).toBeVisible();
  const head = page.getByLabel("Head, m:");

  // the student keeps their draft
  const values = encodeURIComponent(JSON.stringify([["pump", "head", 50]]));
  await page.goto(`/systems/pump-fc/?values=${values}`);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancel" })
    .click();
  await expect(page.getByTestId("progress-done")).toBeVisible();
  await expect(head).toHaveValue("200");

  // Back while asked, inside the app: the question goes with the page
  await page.evaluate(
    (url) =>
      (
        window as unknown as { next: { router: { push: (u: string) => void } } }
      ).next.router.push(url),
    `/systems/pump-fc/?values=${values}`,
  );
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // the student takes the values from the link
  await page.goto(`/systems/pump-fc/?values=${values}`);
  await confirmDialog(page);
  await expect(head).toHaveValue("50");
});

test("Dialogs check the name and list what they change", async ({ page }) => {
  await page.getByTestId("fconverter[0].<selected>").check();
  await page.getByTestId("save").click();
  await confirmDialog(page, "P-1");

  // a copy needs a name of its own
  await page.getByTestId("duplicate").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("A copy of P-1 opens");
  await dialog.getByTestId("dialog-name").fill("p-1");
  await dialog.getByTestId("dialog-confirm").click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "A system named “p-1” already exists.",
  );
  await dialog.getByTestId("dialog-name").fill("");
  await expect(dialog.getByRole("alert")).toHaveText("Enter a name.");
  // Escape cancels: no copy
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByTestId("system-name")).toHaveText("P-1");

  // a delete names the systems it removes
  await page.getByRole("link", { name: "My systems" }).click();
  await page.getByRole("button", { name: "Select all" }).click();
  await page.getByRole("button", { name: "Delete selected" }).click();
  await expect(dialog).toContainText("Delete 1 system?");
  await expect(dialog.getByRole("listitem")).toHaveText(["P-1"]);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByTestId("system[0].<name>")).toHaveText("P-1");
});
