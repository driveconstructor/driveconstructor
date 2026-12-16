import { expect, test } from "@jest/globals";
import { converterAmbientFactor, machineAmbientFactor } from "../ambient";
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
