import { expect, test } from "@jest/globals";
import { converterAmbientFactor } from "../fconverter";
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
