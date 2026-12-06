import { expect, jest, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem } from "../store";
import { getModel } from "../system";
import { unpackValues } from "../system-utils";

// exercise SYS-3: 6-pulse converter on a 1000 MVA, 6 kV grid
test("THD(u) is K / SCR in %", () => {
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

  // SCR = 1,000,000 kVA / 160 kW = 6250
  expect(system.components.fconverter!.ratedPower).toBe(160);
  expect(system.params!.thdU).toBeCloseTo(0.032, 4); // 200 / 6250, in %
});
