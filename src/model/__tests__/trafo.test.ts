import { expect, jest, test } from "@jest/globals";
import { buildSystem } from "../store";
import { getModel } from "../system";
import { unpackValues } from "../system-utils";

test("a system with no fitting transformer is incomplete, not an error", () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  // 12 kV is above the transformer range (shared links are not range-checked)
  const system = buildSystem(
    getModel("wind-gb-fc-tr"),
    unpackValues(JSON.stringify([["grid", "voltage", 12000]])),
  );

  expect(system.candidates.trafo).toEqual([]);
  expect(system.components.trafo).toBeUndefined();
  expect(system.params).toBeNull();
});
