import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

// Where the wires of each schema picture leave its left and right edges, as y
// on the picture's 200-unit-high canvas. Neighbours in a schema join cleanly
// only if their edges agree, so every picture keeps to the same grid.
const wire = [100];
const shaft = [87, 113];
const twoWires = [72, 128]; // 12-pulse converters, 3-winding transformer
const threeWires = [36, 100, 164]; // cascaded H-bridge, multi-winding transformer
const dfim = [56, 144]; // stator, rotor
const end = null; // the end of a schema: not checked

// picture: [left edge, right edge]
const pictures: Record<string, [number[] | null, number[] | null]> = {
  "el-pump.svg": [end, shaft],
  "el-winch.svg": [end, shaft],
  "el-wind.svg": [end, shaft],
  "el-conveyor.svg": [end, shaft],
  "el-gearbox.svg": [shaft, shaft],
  "el-emachine.svg": [shaft, wire],
  "el-emachine-scim.svg": [shaft, wire],
  "el-emachine-pmsm.svg": [shaft, wire],
  "el-emachine-syrm.svg": [shaft, wire],
  "el-emachine-dfim.svg": [shaft, dfim],
  "el-cable.svg": [wire, wire],
  "el-cable-dfim.svg": [dfim, dfim],
  "el-fconverter.svg": [wire, wire],
  "el-fconverter-2Q-2L-VSC-6p.svg": [wire, wire],
  "el-fconverter-2Q-2L-VSC-12p.svg": [wire, twoWires],
  "el-fconverter-2Q-3L-NPC-VSC.svg": [wire, twoWires],
  "el-fconverter-2Q-ML-SCHB-VSC.svg": [wire, threeWires],
  "el-fconverter-4Q-2L-VSC.svg": [wire, wire],
  "el-fconverter-4Q-3L-NPC-VSC.svg": [wire, wire],
  "el-fconverter-4Q-ML-SCHB-VSC.svg": [wire, threeWires],
  "el-fconverter-2L-dfim.svg": [dfim, wire],
  "el-fconverter-3L-dfim.svg": [dfim, wire],
  "el-trafo.svg": [wire, wire],
  "el-trafo-3-winding.svg": [twoWires, wire],
  "el-trafo-multi-winding.svg": [threeWires, wire],
  "el-switch.svg": [wire, wire],
  "el-grid.svg": [wire, end],
};

// Draws the picture 400 px high and returns, for the outermost pixel column
// on each side, the middle of every line that crosses it (in canvas units).
async function measureEdges(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const scale = 2;
  const height = 200 * scale;
  const width = Math.round((height * image.naturalWidth) / image.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height).data;
  const isLine = (x: number, y: number) =>
    pixels[(y * width + x) * 4 + 3] > 128;

  function lines(x: number) {
    const result: number[] = [];
    let start = -1;
    for (let y = 0; y <= height; y++) {
      const inLine = y < height && isLine(x, y);
      if (inLine && start < 0) start = y;
      if (!inLine && start >= 0) {
        result.push((start + y) / 2 / scale);
        start = -1;
      }
    }
    return result;
  }

  return { left: lines(1), right: lines(width - 2) };
}

// a measured line within one unit of the grid counts as on it
const snap = (measured: number[], grid: number[]) =>
  measured.map((y) => grid.find((g) => Math.abs(g - y) <= 1) ?? y);

test("schema pictures connect on one grid", async ({ page }) => {
  for (const [file, [left, right]] of Object.entries(pictures)) {
    const svg = fs.readFileSync(path.resolve("src/images", file), "base64");
    const edges = await page.evaluate(
      measureEdges,
      "data:image/svg+xml;base64," + svg,
    );
    if (left)
      expect.soft(snap(edges.left, left), `${file}, left`).toEqual(left);
    if (right)
      expect.soft(snap(edges.right, right), `${file}, right`).toEqual(right);
  }
});

test("the schemas of an application have one scale", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/applications/wind/");
  const heights = await page
    .getByRole("group")
    .getByRole("img")
    .evaluateAll((all) =>
      all.map((image) => Math.round(image.getBoundingClientRect().height)),
    );
  expect(heights.length).toBe(28);
  expect(new Set(heights).size).toBe(1);

  const titles = await page
    .getByRole("heading", { level: 2 })
    .evaluateAll((all) => all.map((h) => h.getBoundingClientRect().top));
  expect(new Set(titles).size).toBe(1);
});

// the lines meet on the page only when neighbours touch and have the same
// top and height
for (const [screen, width] of [
  ["desktop", 1280],
  ["phone", 390],
] as const) {
  test(`schema pictures join on the page (${screen})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const kind of ["pump-fc", "wind-gb-fc-tr", "conveyor-gb-fc-tr"]) {
      await page.goto(`/systems/${kind}/`);
      const images = page.getByRole("group").getByRole("img");
      await expect(images.last()).toBeVisible();
      const boxes = await images.evaluateAll((all) =>
        all.map((image) => image.getBoundingClientRect().toJSON()),
      );
      for (const [i, box] of boxes.slice(1).entries()) {
        const at = `${kind}, between pictures ${i + 1} and ${i + 2}`;
        expect.soft(box.top, at).toBeCloseTo(boxes[i].top, 1);
        expect.soft(box.height, at).toBeCloseTo(boxes[i].height, 1);
        expect.soft(box.left, at).toBeCloseTo(boxes[i].right, 1);
      }
    }
  });
}

// A4 is the printed report, on the width between the page margins
for (const [screen, width] of [
  ["small phone", 320],
  ["large phone", 500],
  ["tablet", 1024],
  ["A4", 703],
] as const) {
  test(`schema names do not overlap (${screen})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const kind of ["wind-gb-fc-tr", "conveyor-gb-fc-tr"]) {
      await page.goto(`/systems/${kind}/`);
      await expect(page.getByRole("group").getByText("Grid")).toBeVisible();
      if (screen == "A4") {
        if (kind != "wind-gb-fc-tr") continue; // complete without choices
        await page.goto(`/systems/${kind}/report/`);
        await page.emulateMedia({ media: "print" });
        await expect(page.getByRole("group").getByText("Grid")).toBeVisible();
      }
      const gaps = await page.getByRole("group").evaluate((group) => {
        const names = [...group.querySelectorAll("span")].map((span) => {
          const text = document.createRange();
          text.selectNodeContents(span);
          return { name: span.textContent, box: text.getBoundingClientRect() };
        });
        return names.flatMap((a, i) =>
          names
            .slice(i + 1)
            .filter((b) => Math.abs(a.box.top - b.box.top) < a.box.height / 2)
            .map((b) => ({
              names: `${a.name}, ${b.name}`,
              gap: b.box.left - a.box.right,
            })),
        );
      });
      expect(gaps.length).toBeGreaterThan(0);
      expect(gaps.filter(({ gap }) => gap < 2)).toEqual([]);
    }
  });
}
