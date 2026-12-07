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

  // 190 kVA transformer, 4 % impedance: 190 / 0.04 = 4750 kVA, in series with
  // the 1,000,000 kVA grid gives 4727.5 kVA; SCR = 4727.5 / 160 = 29.5
  expect(system.components.fconverter!.ratedPower).toBe(160);
  expect(system.components.trafo!.ratedPower).toBe(190);
  expect(system.components.trafo!.impedance).toBe(4);
  expect(system.params!.thdU).toBeCloseTo(
    200 / (1 / (1 / 1e6 + 1 / 4750) / 160),
    6,
  ); // 6.77 %
});
