import { expect, test } from "@jest/globals";
import { Gearbox } from "../gearbox";
import { findGearbox } from "../gearbox-sizing";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("worm and bevel stages are limited to 10 and 100 kNm", () => {
  const gearbox = buildSystem(getModel("conveyor-gb-fc")).input
    .gearbox as Gearbox;
  const worm: Gearbox = { ...gearbox, stage1Type: "worm", stage1Ratio: 10 };
  const bevel: Gearbox = { ...gearbox, stage1Type: "bevel", stage1Ratio: 2 };

  // required torque in Nm
  expect(findGearbox(worm, 10000)).toHaveLength(1);
  expect(findGearbox(worm, 10500)).toHaveLength(0);
  expect(findGearbox(bevel, 100000)).toHaveLength(1);
  expect(findGearbox(bevel, 150000)).toHaveLength(0);
});

test("no machine is sized when no gearbox fits", () => {
  // 12 kNm is above the worm limit; a motor for 12 kNm at 1000 rpm exists,
  // but the system has a gearbox and must not be sized without it
  const model = getModel("conveyor-gb-fc");
  let system = buildSystem(model);
  for (const [element, name, value] of [
    ["conveyor", "ratedTorque", 12],
    ["conveyor", "maximumSpeed", 1000],
    ["gearbox", "stage1Type", "worm"],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }

  expect(system.candidates.gearbox).toEqual([]);
  expect(system.candidates.emachine).toEqual([]);
});
