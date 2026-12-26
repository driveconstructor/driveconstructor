import { expect, test } from "@jest/globals";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

// exercise SYS-2: conveyor 5 kNm, helical 1:5; at 40 rpm a self-ventilated
// (IC411) motor needs a larger frame than at 180 rpm
function motors(cooling: "IC411" | "IC416" | "IC71W", minimalSpeed: number) {
  const model = getModel("conveyor-gb-fc");
  let system = buildSystem(model);
  for (const [element, name, value] of [
    ["conveyor", "ratedTorque", 5],
    ["conveyor", "maximumSpeed", 200],
    ["conveyor", "minimalSpeed", minimalSpeed],
    ["conveyor", "overloadAmplitude", 0],
    ["gearbox", "stage1Type", "helical"],
    ["gearbox", "stage1Ratio", 5],
    ["emachine", "cooling", cooling],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  return system.candidates.emachine!;
}
const smallest = (ems: { ratedPower: number }[]) =>
  Math.min(...ems.map((em) => em.ratedPower));

// A. Matveev, 2026-12-25: "ic416 should allow choosing smaller motors than
// ic411 for low speed applications with constant torque"
test("a forced-ventilated motor (IC416) is not derated at low speed", () => {
  expect(smallest(motors("IC411", 40))).toBe(160);
  expect(smallest(motors("IC416", 40))).toBe(110);
  expect(smallest(motors("IC411", 180))).toBe(110);
  expect(smallest(motors("IC416", 180))).toBe(110);
});

// A. Matveev, 2026-12-25: the same for water cooling
test("a water-cooled motor (IC71W) is not derated at low speed", () => {
  expect(smallest(motors("IC71W", 40))).toBe(110);
});
