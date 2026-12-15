import { expect, test } from "@jest/globals";
import {
  bestIndexes,
  comparisonDifference,
  comparisonPoint,
  comparisonValue,
} from "../comparison";

const params = { price: 1000, efficiency100: 95, volume: 0.5, thdU: null };

test("tooltip shows the value of the displayed parameter", () => {
  // efficiency100 is unticked, so volume is the second point
  const model = { price: {}, volume: {} };
  expect(comparisonValue(model, params, 1)).toBe("0.5");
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

test("the best value of a row: lowest price, highest efficiency, ties, not all", () => {
  expect(bestIndexes("price", [41210, 37893, 37893])).toEqual([1, 2]);
  expect(bestIndexes("efficiency100", [92.1, 94.3, null])).toEqual([1]);
  expect(bestIndexes("thdU", [null, 3])).toEqual([]);
  expect(bestIndexes("efficiency50", [92.4, 92.4, 92.4])).toEqual([]);
});

test("differences: relative for prices, points for values in %", () => {
  expect(comparisonDifference("price", 41210, 37893)).toBe("+8.8 %");
  expect(comparisonDifference("weight", 900, 1000)).toBe("−10 %");
  expect(comparisonDifference("efficiency100", 94.3, 92.1)).toBe("+2.2 pt");
  expect(comparisonDifference("price", 100, 100)).toBe("±0 %");
  expect(comparisonDifference("thdU", null, 3)).toBeNull();
});
