import { expect, test } from "@jest/globals";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

// A. Matveev, 2026-12-25: "Ic416 should not be cheaper for the same motor size
// as it contains extra small motor driving a cooling fan"
test.each(["IP21/23", "IP54/55"])("IC416 costs more than IC411, %s", (ip) => {
  const model = getModel("pump-fc");
  const price = (cooling: string) => {
    let system = buildSystem(model);
    for (const [name, value] of [
      ["cooling", cooling],
      ["protection", ip],
    ]) {
      system = updateParam(
        model,
        { ...system, element: "emachine" },
        name,
        value,
      );
    }
    return system.candidates.emachine!.map((em) => em.price);
  };
  const [self, forced] = [price("IC411"), price("IC416")];
  expect(self.length).toBeGreaterThan(0);
  expect(forced.length).toBe(self.length);
  forced.forEach((p, i) => expect(p / self[i]).toBeCloseTo(1 / 0.975, 6));
});
