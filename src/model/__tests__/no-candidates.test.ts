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
  // EM-7 at El Alto (4150 m): with the textbook's voltage derating (0.69)
  // the motor is rated for 660 V, and the case has a design
  expect(size("pump-fc", [...pump, ["emachine", "altitude", 4150]])).toEqual(
    {},
  );
  // FC-4: the converter at El Alto still has no voltage class
  expect(
    size("pump-fc", [...pump, ["fconverter", "altitude", 4150]]).fconverter,
  ).toBe(
    "No converter voltage fits: the converter must be rated for 539 V (voltage derating 0.74), between the 380–440 V and 594–693 V ranges.",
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
    "2Q-2L-VSC-6p converters are for 380–693 V, and the converter must be rated for 6,000 V. Without a transformer only low-voltage converters (up to 693 V) are offered; for this grid choose a system with a transformer.",
  );
  // a 690 V grid with a derated converter does not need a transformer
  expect(
    size("pump-fc", [
      ["grid", "voltage", 690],
      ["fconverter", "altitude", 3000],
    ]).fconverter,
  ).not.toContain("transformer");
});

test("a pump needs some flow and head", () => {
  const { head, flow } = getModel("pump-fc").input.pump.params;
  expect(head.range!.min).toBeGreaterThan(0);
  expect(flow.range!.min).toBeGreaterThan(0);
});

test("says when the motor current is more than any converter carries", () => {
  // C-2 at 100 % duty offers a 2000 kW motor at 1500 rpm; at 400 V no
  // 2Q-2L-VSC-6p converter carries its current
  const reasons = size("conveyor-gb-fc", [
    ["conveyor", "ratedTorque", 50],
    ["conveyor", "maximumSpeed", 150],
    ["conveyor", "minimalSpeed", 75],
    ["conveyor", "overloadAmplitude", 0],
    ["gearbox", "stage1Ratio", 5],
    ["grid", "voltage", 400],
    ["emachine", "ratedPower", 2000],
  ]);
  expect(reasons.fconverter).toMatch(
    /^No 2Q-2L-VSC-6p converter carries the current: it must carry [\d,]+ A for this motor, and the largest one for 400 V carries [\d,]+ A\. Choose another motor\.$/,
  );
});
