import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem } from "../store";
import { getModel } from "../system";
import { unpackValues } from "../system-utils";
import { findVoltageY, getWorkingVoltage } from "../voltage";

type Value = [string, string, unknown];

// sizes a system with the given inputs, choosing the first candidates
function sized(kind: "pump-fc" | "pump-fc-tr", values: Value[]) {
  let system = buildSystem(
    getModel(kind),
    unpackValues(JSON.stringify(values)),
  );
  for (const name of ["emachine", "cable", "fconverter"] as const) {
    const first = system.candidates[name]?.[0];
    if (first != null && system.components[name] == null) {
      system = withCandidates({
        ...system,
        components: { ...system.components, [name]: first },
      });
    }
  }
  const { emachine, cable, fconverter, trafo } = system.components;
  const { powerOnShaft } = system.input.pump as { powerOnShaft: number };
  return {
    powerOnShaft,
    emachine: emachine!,
    cable: cable!,
    fconverter: fconverter!,
    trafo,
  };
}

const at = (voltage: number, altitude: number): Value[] => [
  ["grid", "voltage", voltage],
  ["emachine", "altitude", altitude],
  ["fconverter", "altitude", altitude],
];

// the active power the motor draws, from its voltage and current (kW)
function electricalPower(m: ReturnType<typeof sized>["emachine"]) {
  return (
    (Math.sqrt(3) * m.workingVoltage * m.workingCurrent * m.cosFi100) / 1000
  );
}

test("the 400 V motor covers supplies up to 440 V, as in the textbook", () => {
  expect(findVoltageY(440)?.value).toBe(400);
  expect(findVoltageY(441)?.value).toBe(660);
  expect(findVoltageY(690)?.value).toBe(660);

  const { emachine, fconverter } = sized("pump-fc", at(440, 1000));
  expect(emachine.ratedVoltageY.value).toBe(400);
  expect(fconverter.ratedPower).toBe(160); // was 110
});

test("below its range the motor works at the supply voltage", () => {
  const lv400 = findVoltageY(400)!;
  const lv660 = findVoltageY(660)!;
  expect(getWorkingVoltage(lv400, 380)).toBe(400);
  expect(getWorkingVoltage(lv400, 440)).toBe(400);
  expect(getWorkingVoltage(lv660, 690)).toBe(660);
  expect(getWorkingVoltage(lv660, 400)).toBe(400);
});

test.each([
  ["400 V", "pump-fc", 400, 2240, 660, 400],
  ["690 V", "pump-fc", 690, 1500, 3300, 690],
] as const)(
  "at altitude the current is calculated at the real supply: %s",
  (_, kind, voltage, altitude, motorVoltage, workingVoltage) => {
    const { powerOnShaft, emachine, cable, fconverter } = sized(
      kind,
      at(voltage, altitude),
    );
    expect(emachine.ratedVoltageY.value).toBe(motorVoltage);
    expect(emachine.workingVoltage).toBe(workingVoltage);

    // the motor draws enough for the pump's shaft power (about 125 kW)
    const neededPower = (powerOnShaft * 100) / emachine.efficiency100;
    expect(electricalPower(emachine) / neededPower).toBeGreaterThan(0.99);

    // the converter carries that current, and the cable losses are compared
    // with the power at the same voltage
    expect(fconverter.currentLO).toBeGreaterThanOrEqual(
      emachine.workingCurrent,
    );
    expect(cable.efficiency100).toBeCloseTo(
      100 * (1 - cable.losses / electricalPower(emachine)),
      6,
    );
  },
);

test("with a transformer the supply is the voltage after it", () => {
  const { emachine } = sized("pump-fc-tr", at(6000, 1500));
  expect(emachine.ratedVoltageY.value).toBe(3300);
  expect(emachine.workingVoltage).toBeLessThan(700);
});

test("the transformer is not oversized for the class of its LV side", () => {
  // 2200-2550 V is in the 3300 V class; the pump needs about 160 kVA
  const { emachine, trafo } = sized("pump-fc-tr", [
    ["fconverter", "type", "4Q-3L-NPC-VSC"],
    ["trafo", "sideVoltageLV", "2200-2550"],
  ]);
  expect(emachine.workingVoltage).toBeCloseTo(2362, 0);
  expect(trafo!.voltageLVmax).toBe(3300);
  expect(trafo!.ratedPower).toBe(175);
});

test("FC-4: the converter is larger in Mexico than in Madrid", () => {
  const request = (altitude: number) =>
    sized("pump-fc", [
      ["pump", "flow", 50],
      ["pump", "head", 60],
      ["pump", "ratedEfficiency", 83],
      ["pump", "ratedSpeed", 950],
      ["emachine", "type", "SCIM"],
      ["cable", "length", 30],
      ...at(400, altitude),
    ]).fconverter.ratedPower;
  expect(request(667)).toBe(55);
  expect(request(2240)).toBe(75); // was 37
});
