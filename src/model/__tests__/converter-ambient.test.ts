import { expect, test } from "@jest/globals";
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
