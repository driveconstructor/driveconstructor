import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, createSystem, getSystem, saveSystem } from "../store";
import { getModel, getSystemKinds } from "../system";
import { unpackValues } from "../system-utils";

describe("buildSystem", () => {
  beforeEach(() => localStorage.clear());

  test("sizes a system without persisting it", () => {
    const system = buildSystem(getModel("pump-fc"));

    expect(localStorage.length).toBe(0);
    expect(system.kind).toBe("pump-fc");
    expect(system.components.emachine).toBeDefined();
    expect(system.candidates.fconverter?.length).toBeGreaterThan(0);
  });

  test("applies values from a shared link", () => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    const values = unpackValues(
      JSON.stringify([
        ["pump", "head", 80],
        ["cable", "length", 120],
      ]),
    );
    const defaults = buildSystem(getModel("pump-fc"));
    const system = buildSystem(getModel("pump-fc"), values);

    expect(system.input.pump.head).toBe(80);
    expect(system.input.cable.length).toBe(120);
    expect(system.input.pump.flow).toBe(defaults.input.pump.flow);
    // calculated parameters follow the new values: shaft power ~ head
    expect(system.input.pump.powerOnShaft).toBeCloseTo(
      (defaults.input.pump.powerOnShaft * 80) / defaults.input.pump.head,
    );
  });
});

test("ignores shared-link values that are out of range or not numbers", () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  const defaults = buildSystem(getModel("pump-fc"));
  const system = buildSystem(
    getModel("pump-fc"),
    unpackValues(
      JSON.stringify([
        ["grid", "voltage", 12000], // range 380..11000
        ["pump", "ratedEfficiency", "abc"],
        ["pump", "head", 80],
      ]),
    ),
  );

  expect(system.input.grid.voltage).toBe(defaults.input.grid.voltage);
  expect(system.input.pump.ratedEfficiency).toBe(
    defaults.input.pump.ratedEfficiency,
  );
  expect(system.input.pump.head).toBe(80);
});

test("checks a shared gear ratio against the range of its stage type", () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  const link = (ratio: number) =>
    buildSystem(
      getModel("conveyor-gb-fc"),
      unpackValues(
        JSON.stringify([
          ["gearbox", "stage1Type", "worm"],
          ["gearbox", "stage1Ratio", ratio],
        ]),
      ),
    ).input.gearbox;

  expect(link(20).stage1Ratio).toBe(20); // worm: 10..40
  expect(link(50).stage1Ratio).toBe(10); // out of range: worm default
});

describe("createSystem", () => {
  beforeEach(() => localStorage.clear());

  test("builds and saves a draft for every system kind", () => {
    for (const { kind } of getSystemKinds()) {
      const system = createSystem(getModel(kind));
      expect(system.id).toBe(`draft_${kind}`);
      expect(
        JSON.parse(localStorage.getItem(`dc-v1.system.${system.id}`)!),
      ).toEqual(JSON.parse(JSON.stringify(system)));
    }
    expect(localStorage.length).toBe(getSystemKinds().length);
  });
});

describe("getSystem", () => {
  beforeEach(() => localStorage.clear());

  test("recalculates results saved with an older model", () => {
    let system = { ...buildSystem(getModel("pump-fc")), id: "saved" };
    for (const name of ["emachine", "fconverter"] as const) {
      const components = {
        ...system.components,
        [name]: system.candidates[name]![0],
      };
      system = withCandidates({ ...system, components });
    }
    saveSystem({ ...system, params: { ...system.params!, price: 1 } });

    expect(getSystem("saved").params!.price).toBe(system.params!.price);
    expect(getSystem("saved").components).toEqual(system.components);
  });
});
