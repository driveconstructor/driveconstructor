import { expect, test } from "@jest/globals";
import { comparisonValue } from "../comparison";

const params = { price: 1000, efficiency100: 95, volume: 0.5, thdU: null };

test("tooltip shows the value of the displayed parameter", () => {
  // efficiency100 is unticked, so volume is the second point
  const model = { price: {}, volume: {} };
  expect(comparisonValue(model, params, 1)).toBe("0.50");
});

test("tooltip shows N/A for a missing value", () => {
  expect(comparisonValue({ thdU: {} }, params, 0)).toBe("N/A");
});
