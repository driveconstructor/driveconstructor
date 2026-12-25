import { expect, test } from "@jest/globals";
import { emachineDesignation } from "../emachine-utils";
import { findVoltageY } from "../voltage";

function name(ratedPower: number) {
  return emachineDesignation(
    { type: "SCIM", ratedPower, ratedSynchSpeed: 1500 } as any,
    findVoltageY(400)!,
    90,
    "IC411",
    "IP54/55",
    "cast iron",
    "B3",
    "IE3",
  );
}

test("a motor name gives the rated power as in the catalog", () => {
  expect(name(1.1)).toMatch(/^IM-1\.1-LV-400-/);
  expect(name(30)).toMatch(/^IM-30-LV-400-/);
  // were both "IM-2-…"
  expect(name(1.5)).not.toBe(name(2.2));
});
