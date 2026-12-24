import { expect, test } from "@jest/globals";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("duty and torque derating size the motor of a conveyor", () => {
  // exercise C-2: conveyor 50 kNm, 75...150 rpm, helical 1:5
  function motors(...extra: [string, string, number][]) {
    const model = getModel("conveyor-gb-fc");
    let system = buildSystem(model);
    for (const [element, name, value] of [
      ["conveyor", "ratedTorque", 50],
      ["conveyor", "maximumSpeed", 150],
      ["conveyor", "minimalSpeed", 75],
      ["conveyor", "overloadAmplitude", 0],
      ["gearbox", "stage1Type", "helical"],
      ["gearbox", "stage1Ratio", 5],
      ...extra,
    ] as const) {
      system = updateParam(model, { ...system, element }, name, value);
    }
    return Math.min(...system.candidates.emachine!.map((em) => em.ratedPower));
  }

  // smallest motor in kW; all were 800 kW before
  expect(motors()).toBe(800);
  expect(motors(["conveyor", "duty", 70])).toBe(560);
  expect(motors(["conveyor", "duty", 50])).toBe(400);
  // 50 °C ambient: torque derating 0.92
  expect(motors(["emachine", "ambientTemperature", 50])).toBe(900);
});

test("a low duty still gives a motor that carries the overload", () => {
  // the default direct drives, 20 % overload; no motor was offered at 50 %
  for (const [kind, element, power] of [
    ["conveyor-fc", "conveyor", 90],
    ["winch-fc", "winch", 45],
  ] as const) {
    const model = getModel(kind);
    const system = updateParam(
      model,
      { ...buildSystem(model), element },
      "duty",
      50,
    );
    const motors = system.candidates.emachine!;
    expect(Math.min(...motors.map((em) => em.ratedPower))).toBe(power);
  }
});
