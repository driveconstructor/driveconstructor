import { expect, test } from "@jest/globals";
import { explainNoCandidates } from "../no-candidates";
import { withCandidates } from "../sizing";
import { buildSystem, updateParam } from "../store";
import { getModel, SystemKind } from "../system";

function size(kind: SystemKind, values: [string, string, number | string][]) {
  const model = getModel(kind);
  let system = buildSystem(model);
  for (const [element, name, value] of values) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  // choose the first motor and cable, as a user would
  for (const name of ["emachine", "cable"] as const) {
    const first = system.candidates[name]?.[0];
    if (first != null && system.components[name] == null) {
      system = withCandidates({
        ...system,
        components: { ...system.components, [name]: first },
      });
    }
  }
  return explainNoCandidates(system);
}

const pump: [string, string, number][] = [
  ["pump", "head", 60],
  ["pump", "flow", 50],
  ["pump", "ratedEfficiency", 83],
  ["pump", "ratedSpeed", 950],
  ["grid", "voltage", 400],
];

test("explains why exercise cases have no motor or converter", () => {
  // EM-7 and FC-4 at El Alto (4150 m), FC-1 pump on 6 kV
  expect(size("pump-fc", [...pump, ["emachine", "altitude", 4150]])).toEqual({
    emachine:
      "No 3,300 V motor fits the required rating and the inputs. The motor must be rated for 758 V (voltage derating 0.53), so the next motor voltage is 3,300 V.",
    cable: "No motor, so no cable is sized.",
    fconverter: "No motor, so no converter is sized.",
  });
  expect(
    size("pump-fc", [...pump, ["fconverter", "altitude", 4150]]).fconverter,
  ).toBe(
    "No converter voltage fits: the converter must be rated for 590 V (voltage derating 0.68), between the 432–504 V and 594–693 V ranges.",
  );
  expect(
    size("pump-fc", [
      ["pump", "head", 200],
      ["pump", "flow", 60],
      ["pump", "ratedEfficiency", 81],
      ["pump", "ratedSpeed", 600],
      ["grid", "voltage", 6000],
    ]).fconverter,
  ).toBe(
    "2Q-2L-VSC-6p converters are for 360–693 V, and the converter must be rated for 6,000 V.",
  );
});

test("a load below the smallest motor is named, not shown as 0 kNm", () => {
  // 1 l/s at 1 m: about 12 W, far below the smallest motor (1.1 kW)
  const reasons = size("pump-fc", [
    ["pump", "flow", 1],
    ["pump", "head", 1],
  ]);
  expect(reasons.emachine).toMatch(
    /^No motor rating for [\d.]+ Nm at 1,450 rpm: the load \([\d.]+ kW\) is below the smallest motor, 1.1 kW/,
  );
});

test("a pump needs some flow and head", () => {
  const { head, flow } = getModel("pump-fc").input.pump.params;
  expect(head.range!.min).toBeGreaterThan(0);
  expect(flow.range!.min).toBeGreaterThan(0);
});

test("a 480 V grid gets 480 V motors and converters", () => {
  const model = getModel("pump-fc");
  let system = updateParam(
    model,
    { ...buildSystem(model), element: "grid" },
    "voltage",
    480,
  );
  for (const name of ["emachine", "cable"] as const) {
    system = withCandidates({
      ...system,
      components: { ...system.components, [name]: system.candidates[name]![0] },
    });
  }
  expect(system.components.emachine!.designation).toContain("-LV-480-");
  expect(system.candidates.fconverter![0].designation).toContain("-480-");
});
