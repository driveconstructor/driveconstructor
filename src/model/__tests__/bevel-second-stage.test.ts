import { expect, test } from "@jest/globals";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

// exercise SYS-5, conveyor 10 kNm, 200-300 rpm: "Hel+Bevel+SCIM", the helical
// stage next to the conveyor and the bevel stage next to the motor
test("a bevel stage can follow a helical one", () => {
  const model = getModel("conveyor-gb-fc");
  let system = buildSystem(model);
  for (const [element, name, value] of [
    ["conveyor", "ratedTorque", 10],
    ["conveyor", "maximumSpeed", 300],
    ["conveyor", "minimalSpeed", 200],
    ["conveyor", "overloadAmplitude", 0],
    ["gearbox", "numberOfStages", 2],
    ["gearbox", "stage1Type", "helical"],
    ["gearbox", "stage1Ratio", 3],
    ["gearbox", "stage2Type", "bevel"],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  // the bevel stage starts at its own smallest ratio
  expect(system.input.gearbox.stage2Ratio).toBe(2);
  const [gearbox] = system.candidates.gearbox!;
  expect(gearbox.designation).toBe("H-B-6");
  expect(gearbox.efficiency100).toBeCloseTo(98 * 0.99, 5);
  expect(system.candidates.emachine!.length).toBeGreaterThan(0);
});
