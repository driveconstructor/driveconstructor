import { expect, test } from "@jest/globals";
import { comparisonPoint, comparisonValue } from "../comparison";

const params = { price: 1000, efficiency100: 95, volume: 0.5, thdU: null };

test("tooltip shows the value of the displayed parameter", () => {
  // efficiency100 is unticked, so volume is the second point
  const model = { price: {}, volume: {} };
  expect(comparisonValue(model, params, 1)).toBe("0.50");
});

test("tooltip shows N/A for a missing value", () => {
  expect(comparisonValue({ thdU: {} }, params, 0)).toBe("N/A");
});

test("the best price is on the edge, twice the price half-way", () => {
  expect(comparisonPoint("price", {}, [1000, 2000], 1000)).toBe(1);
  expect(comparisonPoint("price", {}, [1000, 2000], 2000)).toBe(0.5);
});

test("efficiency uses its fixed range", () => {
  const range = { min: 75, max: 100 };
  expect(comparisonPoint("efficiency100", range, [95], 95)).toBeCloseTo(0.8);
  expect(comparisonPoint("efficiency100", range, [70], 70)).toBe(0);
});
