import { expect, Page, test } from "@playwright/test";
import { annotate, imageDir, shoot, steady } from "./annotate";

// The pictures of the user's guide, content/docs/exercises/index.mdx, in the
// order the guide shows them. Each step is done the way a student does it;
// the notes are placed by hand, in pixels from the element they point at.

test.beforeEach(async ({ page }) => {
  // dates on the report and in My systems stay the same from run to run
  await page.clock.setFixedTime(new Date("2026-09-01T10:00:00"));
});

const nav = (page: Page, name: string) =>
  page.getByRole("navigation").getByRole("link", { name });

test("Main page", async ({ page }) => {
  await page.goto("/");
  await steady(page);
  // the menu shows "Send feedback" only when the build has the form's
  // address (npm run docs:screenshots gives it one; a CI build may not)
  const feedback = nav(page, "Send feedback");
  const feedbackNote =
    (await feedback.count()) > 0
      ? [
          {
            target: feedback,
            text: "Comments, proposals and problems, to the course developers",
            dx: 340,
            dy: 0,
            width: 330,
          },
        ]
      : [];
  await annotate(page, [
    ...feedbackNote,
    {
      target: nav(page, "Textbook"),
      text: "Read the textbook before you start",
      dx: -40,
      dy: 132,
      width: 300,
    },
    {
      target: nav(page, "Exercises"),
      text: "The exercises",
      dx: 150,
      dy: 132,
      width: 130,
    },
    {
      target: nav(page, "My systems"),
      text: "Your saved systems, for benchmarking",
      dx: 330,
      dy: 128,
      width: 300,
    },
    {
      target: page.getByTestId("pump"),
      text: "Opens the system topologies for pumps",
      dx: -10,
      dy: 128,
    },
    {
      target: page.getByRole("link", { name: "Help" }).first(),
      text: "Opens the textbook chapter on pumps",
      dx: 190,
      dy: 68,
    },
  ]);
  await shoot(page, "main-page");
});

test("Topology page", async ({ page }) => {
  await page.goto("/applications/pump/");
  await steady(page);
  await annotate(page, [
    {
      target: page.getByTestId("pump-fc"),
      text: "Starts a new system with this topology",
      dx: 120,
      dy: 110,
    },
  ]);
  await shoot(page, "topology");
});

test("Design page and candidates", async ({ page }) => {
  await page.goto("/applications/pump/");
  await page.getByTestId("pump-fc").click();
  await expect(page.getByTestId("system-name")).toHaveText("Unsaved draft");
  await steady(page);
  await annotate(page, [
    {
      target: page.getByTestId("progress.fconverter"),
      text: "What is still to choose: click it to go to the candidates",
      dx: 300,
      dy: -90,
      width: 420,
    },
    { target: page.getByTestId("pump.<icon>"), text: "", dx: 0, dy: 0 },
    {
      target: page.getByTestId("fconverter.<icon>"),
      text: "Click a component to set its parameters, starting with the mechanism",
      dx: 200,
      dy: 395,
      width: 230,
    },
    {
      target: page.getByRole("button", { name: "Advanced parameters" }),
      text: "All the component's parameters",
      dx: 270,
      dy: 0,
      width: 230,
    },
    {
      target: page.getByTestId("graph-legend"),
      text: "Load and motor curves: see the textbook chapter «Sizing principles»",
      dx: -120,
      dy: 75,
      width: 300,
    },
    {
      target: page.getByRole("button", { name: "Show report" }),
      text: "Greyed out until every component is chosen; point at it to see why",
      dx: -120,
      dy: 525,
      width: 250,
    },
  ]);
  await shoot(page, "design");

  // the frequency converter has two candidates: the student picks one
  await page.getByTestId("fconverter[0].<selected>").scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy(0, 150));
  await steady(page);
  await annotate(page, [
    {
      target: page.getByTestId("fconverter[0].label.<selected>"),
      text: "Two candidates: pick one",
      dx: 420,
      dy: -38,
    },
    {
      target: page.getByTestId("fconverter[1].label.<selected>"),
      text: "",
      dx: 0,
      dy: 0,
    },
  ]);
  const top = (await page
    .getByText(/^Frequency converter \(2\)/)
    .boundingBox())!.y;
  await shoot(page, "candidates", {
    x: 0,
    y: top - 10,
    width: 1280,
    height: 420,
  });
});

test("Transformer", async ({ page }) => {
  await page.goto("/applications/pump/");
  await page.getByTestId("pump-fc-tr").click();
  await page.getByTestId("trafo.<icon>").click();
  await steady(page);
  await annotate(page, [
    {
      target: page.getByTestId("trafo.<icon>"),
      text: "The transformer's parameters define the rest of the drive train",
      dx: 330,
      dy: -185,
      width: 480,
    },
    {
      target: page.getByLabel("Voltage (LV):"),
      text: "This voltage sets the voltage level for the machine and the converter",
      dx: 95,
      dy: 52,
      width: 300,
    },
  ]);
  await shoot(page, "trafo", { x: 0, y: 40, width: 1280, height: 440 });

  await page.getByLabel("Voltage (LV):").selectOption("380-440");
  await page.getByRole("button", { name: "Advanced parameters" }).click();
  await page.getByLabel("Tappings:").selectOption({ label: "+2.5%" });
  await steady(page);
  const beside = { dx: 210, dy: 0, width: 190 };
  await annotate(page, [
    {
      target: page.getByLabel("Transformation ratio:"),
      text: "The ratio follows",
      ...beside,
    },
    {
      target: page.getByLabel("Voltage (LV):"),
      text: "Another voltage level",
      ...beside,
    },
    {
      target: page.getByLabel("Tappings:"),
      text: "Adjust the ratio with the tappings",
      ...beside,
      dy: 4,
    },
  ]);
  await shoot(page, "trafo-tappings", {
    x: 0,
    y: 40,
    width: 1280,
    height: 600,
  });
});

test.describe(() => {
  // the converter's and the transformer's icons, at twice the size so their
  // lines can be counted
  test.use({ deviceScaleFactor: 2 });

  test("Transformer and converter must match", async ({ page }) => {
    await page.goto("/applications/pump/");
    await page.getByTestId("pump-fc-tr").click();
    const scheme = async (name: string, windings: string, type: string) => {
      await page.getByTestId("trafo.<icon>").click();
      // the button opens and closes the advanced parameters
      if (!(await page.getByLabel("Windings:").isVisible())) {
        await page.getByRole("button", { name: "Advanced parameters" }).click();
      }
      await page.getByLabel("Windings:").selectOption(windings);
      await page.getByTestId("fconverter.<icon>").click();
      await page.getByLabel("Type:").selectOption(type);
      // no element highlighted
      await page.getByTestId("pump.<icon>").click();
      await steady(page);
      const a = (await page.getByTestId("fconverter.<icon>").boundingBox())!;
      const b = (await page.getByTestId("trafo.<icon>").boundingBox())!;
      await page.screenshot({
        path: `${imageDir}/${name}.png`,
        clip: { x: a.x, y: a.y, width: b.x + b.width - a.x, height: a.height },
      });
    };
    await scheme("match-wrong-1", "3-winding", "2Q-2L-VSC-6p");
    await scheme("match-wrong-2", "2-winding", "2Q-2L-VSC-12p");
    await scheme("match-right", "3-winding", "2Q-2L-VSC-12p");
  });
});

test("Benchmarking", async ({ page }) => {
  // the first system, with a transformer
  await page.goto("/applications/pump/");
  await page.getByTestId("pump-fc-tr").click();
  await page.getByTestId("fconverter[0].<selected>").check();
  await page.getByRole("button", { name: "Show report" }).click();
  await expect(page.getByTestId("report-date")).toBeVisible();
  await steady(page);
  const systemParams = page
    .getByRole("heading", { name: "System parameters" })
    .locator("..");
  await annotate(page, [
    {
      target: page.getByTestId("save"),
      text: "Save the system to compare it with others",
      dx: 380,
      dy: 37,
      width: 330,
    },
    {
      target: systemParams,
      text: "Values for the drive train as a whole",
      dx: 110,
      dy: 86,
      width: 320,
      box: true,
    },
  ]);
  await shoot(page, "report");

  await page.getByTestId("save").click();
  await page.getByTestId("dialog-name").fill("System 1");
  await steady(page);
  await annotate(page, [
    {
      target: page.getByTestId("dialog-name"),
      text: "Give your system a name",
      dx: 0,
      dy: -150,
    },
    { target: page.getByTestId("dialog-confirm"), text: "", dx: 0, dy: 0 },
  ]);
  await shoot(page, "save-dialog");
  await page.getByTestId("dialog-confirm").click();
  await expect(page.getByTestId("system-name")).toHaveText("System 1");

  await nav(page, "My systems").click();
  await expect(page.getByTestId("system[0].<name>")).toHaveText("System 1");
  await steady(page);
  const home = page.getByRole("link", { name: "DriveConstructor" });
  await annotate(page, [
    {
      target: page.getByTestId("system[0].<name>"),
      text: "Key values of the saved system; its name opens it",
      dx: 330,
      dy: 120,
      width: 380,
    },
    {
      target: home,
      text: "Back to the main page for the next system",
      dx: 300,
      dy: 48,
      width: 330,
    },
  ]);
  await shoot(page, "my-systems-one");

  // the second system, without a transformer, the same way, a little later:
  // My systems lists the newest first, and equal times would leave the order
  // to the systems' random ids
  await page.clock.setFixedTime(new Date("2026-09-01T10:05:00"));
  await home.click();
  await page.getByTestId("pump").click();
  await page.getByTestId("pump-fc").click();
  await page.getByTestId("fconverter[0].<selected>").check();
  await page.getByTestId("save").click();
  await page.getByTestId("dialog-name").fill("System 2");
  await page.getByTestId("dialog-confirm").click();
  await expect(page.getByTestId("system-name")).toHaveText("System 2");

  await nav(page, "My systems").click();
  await page.getByTestId("system[0].<select>").check();
  await page.getByTestId("system[1].<select>").check();
  await steady(page);
  // a link once two systems of one application are ticked
  const compare = page.getByRole("link", { name: "Go to comparison" });
  await annotate(page, [
    { target: page.getByTestId("system[0].<select>"), text: "", dx: 0, dy: 0 },
    {
      target: page.getByTestId("system[1].<select>"),
      text: "Tick the systems",
      dx: 90,
      dy: 100,
      width: 150,
    },
    {
      target: compare,
      text: "Then go to the comparison",
      dx: -150,
      dy: 32,
      width: 230,
    },
  ]);
  await shoot(page, "my-systems-compare");

  await compare.click();
  await steady(page);
  const section = page.locator("#comparison").locator("../..");
  const box = (await section.boundingBox())!;
  await page.setViewportSize({ width: 1280, height: Math.ceil(box.height) });
  await section.screenshot({ path: `${imageDir}/comparison.png` });
});
