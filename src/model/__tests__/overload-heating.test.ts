import { expect, test } from "@jest/globals";
import { overloadHeating } from "../mechanism-params";
import { explainNoCandidates } from "../no-candidates";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

const overload = (amplitude: number, duration: number, period: number) => ({
  overloadAmplitude: amplitude,
  overloadDuration: duration,
  overloadCyclePeriod: period,
});

test("the RMS torque of an overload cycle", () => {
  expect(overloadHeating(overload(0, 60, 120))).toBe(1);
  // sqrt((1.5² * 60 + 60) / 120)
  expect(overloadHeating(overload(50, 60, 120))).toBeCloseTo(1.275, 3);
  expect(overloadHeating(overload(50, 60, 600))).toBeCloseTo(1.061, 3);
  expect(overloadHeating(overload(100, 10, 60))).toBeCloseTo(1.225, 3);
  // an overload longer than its cycle never ends
  expect(overloadHeating(overload(50, 120, 30))).toBe(1.5);
});

// exercise FC-5: 10 kNm at 100...200 rpm, helical 1:5 (2041 Nm on the motor
// shaft), 30 °C (108 %), 1000 rpm
function sizes(type: string, ...values: number[]) {
  const model = getModel("conveyor-gb-fc");
  const [a, on, period] = values;
  let system: any = buildSystem(model);
  for (const [element, name, value] of [
    ["conveyor", "ratedTorque", 10],
    ["conveyor", "maximumSpeed", 200],
    ["conveyor", "minimalSpeed", 100],
    ["conveyor", "overloadAmplitude", a],
    ["conveyor", "overloadDuration", on],
    ["conveyor", "overloadCyclePeriod", period],
    ["gearbox", "stage1Type", "helical"],
    ["gearbox", "stage1Ratio", 5],
    ["emachine", "type", type],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  return {
    motor: Math.min(
      ...system.candidates.emachine
        .filter((em: any) => em.ratedSynchSpeed == 1000)
        .map((em: any) => em.ratedPower),
    ),
    gearbox: system.candidates.gearbox[0].designation,
  };
}

test("the motor fits both the peak and the heating of the overloads", () => {
  const conveyors = [
    [10, 60, 600],
    [10, 60, 120],
    [50, 60, 600],
    [50, 60, 120],
    [100, 2, 60],
    [100, 10, 60],
  ];
  const motors = (type: string) =>
    conveyors.map((c) => sizes(type, ...c).motor);
  // 200 kW for all six by the peak alone; e.g. the fourth: 2041 * 1.275 / 1.08
  // = 2409 Nm, and 250 kW gives 2403 Nm
  expect(motors("SCIM")).toEqual([200, 250, 250, 280, 250, 250]);
  // the peak of 100 % sets the last two: 4000 / 1.5 = 2667 Nm
  expect(motors("PMSM")).toEqual([200, 250, 250, 280, 280, 280]);
  // the gearbox is sized for the load, as before
  expect(new Set(conveyors.map((c) => sizes("SCIM", ...c).gearbox)).size).toBe(
    1,
  );
});

test("the reason for no motor names the heating, not a larger load", () => {
  const reason = (amplitude: number, ratedTorque: number) => {
    const model = getModel("conveyor-fc");
    let system: any = buildSystem(model);
    for (const [name, value] of [
      ["ratedTorque", ratedTorque],
      ["maximumSpeed", 1200],
      ["overloadAmplitude", amplitude],
      ["overloadDuration", 60],
      ["overloadCyclePeriod", 120],
    ] as const) {
      system = updateParam(
        model,
        { ...system, element: "conveyor" },
        name,
        value,
      );
    }
    return explainNoCandidates(system).emachine;
  };
  // 6,283 kW on the shaft: below the largest motor without the overloads
  expect(reason(50, 50)).toMatch(
    /^No motor rating for [\d.]+ kNm \(including the heating of the overloads\) at 1,200 rpm: the required power \([\d,]+ kW\) is above the largest motor, 7,100 kW\.$/,
  );
  expect(reason(0, 80)).toMatch(
    /^No motor rating for [\d.]+ kNm at 1,200 rpm: the load \(/,
  );
});

test("the limit on oversizing counts the heating too", () => {
  // 1 kNm at 75...250 rpm with the default overload: at 500 rpm the low speed
  // needs 90 kW (1719 Nm), within 1000 * 1.036 / 0.6 = 1727 Nm
  const model = getModel("conveyor-fc");
  let system: any = buildSystem(model);
  for (const [element, name, value] of [
    ["conveyor", "ratedTorque", 1],
    ["conveyor", "maximumSpeed", 250],
    ["conveyor", "minimalSpeed", 75],
    ["emachine", "type", "PMSM"],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  expect(
    system.candidates.emachine.map((em: any) => [
      em.ratedSynchSpeed,
      em.ratedPower,
    ]),
  ).toEqual([
    [300, 45],
    [500, 90],
  ]);
});
