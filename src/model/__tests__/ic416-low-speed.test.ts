import { expect, test } from "@jest/globals";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("IC416 motors are not derated at low speed", () => {
  // exercise SYS-2, case 1: conveyor 5 kNm, 40...200 rpm, helical 1:5; at
  // 40 rpm a self-ventilated (IC411) motor needs a larger frame
  function smallestMotor(cooling: "IC411" | "IC416") {
    const model = getModel("conveyor-gb-fc");
    let system = buildSystem(model);
    for (const [element, name, value] of [
      ["conveyor", "ratedTorque", 5],
      ["conveyor", "minimalSpeed", 40],
      ["conveyor", "maximumSpeed", 200],
      ["conveyor", "overloadAmplitude", 0],
      ["gearbox", "stage1Type", "helical"],
      ["gearbox", "stage1Ratio", 5],
      ["emachine", "cooling", cooling],
    ] as const) {
      system = updateParam(model, { ...system, element }, name, value);
    }
    return Math.min(...system.candidates.emachine!.map((em) => em.ratedPower));
  }

  expect(smallestMotor("IC411")).toBe(160);
  expect(smallestMotor("IC416")).toBe(110);
});
