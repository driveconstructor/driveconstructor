import { expect, test } from "@jest/globals";
import {
  cableAltitudeFactor,
  converterAltitudeFactor,
  converterAltitudeVoltageFactor,
  converterAmbientFactor,
  converterCoolantFactor,
  machineAltitudeFactor,
  machineAltitudeVoltageFactor,
  machineAmbientFactor,
  machineCoolantFactor,
  transformerCoolantFactor,
} from "../derating";
import { getEfficiency100 } from "../gearbox-sizing";
import { buildSystem } from "../store";
import { getModel } from "../system";

test("a converter carries 102 % of its current at 30 °C", () => {
  // textbook: 102 % at 30 °C ambient (the model had 105 %)
  const system = buildSystem(getModel("pump-fc"));
  const fc = system.input.fconverter as {
    ambientTemperature: number;
    overallCurrentDerating: number;
  };
  expect(fc.ambientTemperature).toBe(30);
  expect(fc.overallCurrentDerating).toBeCloseTo(1.02, 4);
});

test("the ambient factor follows the textbook table", () => {
  // Ambient and coolant temperatures, Table 1: frequency converter
  for (const [t, k] of [
    [30, 1.02],
    [35, 1.0],
    [40, 0.98],
    [45, 0.92],
    [50, 0.84],
  ]) {
    expect(converterAmbientFactor(t)).toBeCloseTo(k, 6);
  }
  expect(converterAmbientFactor(42.5)).toBeCloseTo(0.95, 6);
  expect(converterAmbientFactor(0)).toBeCloseTo(1.02, 6);
  expect(converterAmbientFactor(60)).toBeCloseTo(0.68, 6);
});

test("a motor and a transformer carry 108 % at 30 °C", () => {
  // textbook: 108 % at 30 °C ambient (the model had 100 % below 40 °C)
  const system = buildSystem(getModel("pump-fc-tr"));
  const input = system.input as unknown as Record<
    "emachine" | "trafo",
    {
      ambientTemperature: number;
      overallTorqueDerating?: number;
      overallCurrentDerating?: number;
    }
  >;
  expect(input.emachine.ambientTemperature).toBe(30);
  expect(input.emachine.overallTorqueDerating).toBeCloseTo(1.08, 4);
  expect(input.trafo.overallCurrentDerating).toBeCloseTo(1.08, 4);
});

test("the machine and transformer factor follows the textbook table", () => {
  // Ambient and coolant temperatures, Table 1: electric machine & transformer
  for (const [t, k] of [
    [30, 1.08],
    [35, 1.04],
    [40, 1.0],
    [45, 0.96],
    [50, 0.92],
  ]) {
    expect(machineAmbientFactor(t)).toBeCloseTo(k, 6);
  }
  expect(machineAmbientFactor(0)).toBeCloseTo(1.08, 6);
  // above 50 °C as before: -0.8 % per °C
  expect(machineAmbientFactor(60)).toBeCloseTo(0.84, 6);
});

// every row of the textbook's tables
test.each([
  // Ambient and coolant temperatures, Table 2 (coolant, °C)
  [
    "machine coolant",
    machineCoolantFactor,
    [20, 30, 35, 40, 45, 50],
    [1.1, 1.08, 1.04, 1.0, 0.96, 0.92],
  ],
  [
    "converter coolant",
    converterCoolantFactor,
    [20, 30, 35, 40, 45, 50],
    [1.05, 1.04, 1.0, 0.92, 0.84, 0.76],
  ],
  [
    "transformer coolant",
    transformerCoolantFactor,
    [20, 30, 35, 40, 45, 50],
    [1.05, 1.04, 1.0, 1.0, 0.96, 0.92],
  ],
  // Altitude and derating, Table 1 (power, m)
  [
    "machine altitude",
    machineAltitudeFactor,
    [1000, 2000, 3000, 4000],
    [1.0, 0.92, 0.84, 0.76],
  ],
  [
    "converter altitude",
    converterAltitudeFactor,
    [1000, 2000, 3000, 4000],
    [1.0, 0.9, 0.85, 0.81],
  ],
  [
    "cable altitude",
    cableAltitudeFactor,
    [1000, 2000, 3000, 4000],
    [1.0, 0.99, 0.96, 0.9],
  ],
  // Altitude and derating, Table 2 (voltage, m)
  [
    "machine voltage",
    machineAltitudeVoltageFactor,
    [1000, 2000, 3000, 4000],
    [1.0, 0.9, 0.8, 0.72],
  ],
  [
    "converter voltage",
    converterAltitudeVoltageFactor,
    [1000, 2000, 3000, 4000],
    [1.0, 1.0, 0.88, 0.76],
  ],
] as const)("%s follows the textbook table", (_, factor, xs, ks) => {
  xs.forEach((x, i) => expect(factor(x)).toBeCloseTo(ks[i], 6));
});

test("below 1000 m there is no altitude derating", () => {
  expect(machineAltitudeFactor(0)).toBe(1);
  expect(machineAltitudeVoltageFactor(500)).toBe(1);
  expect(cableAltitudeFactor(0)).toBe(1);
});

test("a helical stage is 98 % efficient", () => {
  // textbook, Gearboxes: "we assume rated efficiency of 98%"
  expect(getEfficiency100("helical", 3)).toBe(0.98);
});
