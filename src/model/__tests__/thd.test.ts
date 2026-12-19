import { expect, jest, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem } from "../store";
import { getModel } from "../system";
import { unpackValues } from "../system-utils";

// exercise SYS-3: 6-pulse converter on a 1000 MVA, 6 kV grid
test("THD(u) is K / SCR at the transformer LV side, in %", () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  let system = buildSystem(
    getModel("pump-fc-tr"),
    unpackValues(
      JSON.stringify([
        ["pump", "flow", 50],
        ["pump", "head", 200],
        ["grid", "voltage", 6000],
        ["grid", "shortCircuitPower", 1000],
        ["fconverter", "type", "2Q-2L-VSC-6p"],
      ]),
    ),
  );
  for (const component of ["fconverter", "trafo"] as const) {
    system = withCandidates({
      ...system,
      components: {
        ...system.components,
        [component]: system.candidates[component]![0],
      },
    });
  }

  // 175 kVA transformer, 4 % impedance: 175 / 0.04 = 4375 kVA, in series with
  // the 1,000,000 kVA grid gives 4355.9 kVA; SCR = 4355.9 / 160 = 27.2
  expect(system.components.fconverter!.ratedPower).toBe(160);
  expect(system.components.trafo!.ratedPower).toBe(175);
  expect(system.components.trafo!.impedance).toBe(4);
  expect(system.params!.thdU).toBeCloseTo(7.346, 3); // 200 / 27.22
});

// exercise SYS-3: airport (3 %) 4Q, office (5 %) 12-pulse, factory (10 %) 6-pulse
test.each([
  ["2Q-2L-VSC-6p", "2-winding", 7.346],
  ["2Q-2L-VSC-12p", "3-winding", 4.408],
  ["4Q-2L-VSC", "2-winding", 1.469],
])("SYS-3 THD(u) of %s", (type, typeIII, thdU) => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  let system = buildSystem(
    getModel("pump-fc-tr"),
    unpackValues(
      JSON.stringify([
        ["pump", "flow", 50],
        ["pump", "head", 200],
        ["grid", "voltage", 6000],
        ["grid", "shortCircuitPower", 1000],
        ["fconverter", "type", type],
        ["trafo", "typeIII", typeIII],
      ]),
    ),
  );
  for (const component of ["fconverter", "trafo"] as const) {
    system = withCandidates({
      ...system,
      components: {
        ...system.components,
        [component]: system.candidates[component]![0],
      },
    });
  }
  expect(system.params!.thdU).toBeCloseTo(thdU, 3);
});
