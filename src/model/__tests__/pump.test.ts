import { expect, jest, test } from "@jest/globals";
import { systemGraphData } from "../graph-data";
import { buildSystem } from "../store";
import { getModel } from "../system";
import { unpackValues } from "../system-utils";

test("the graph has no invalid points when minimal speed equals rated speed", () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  const model = getModel("pump-fc");
  const ratedSpeed = model.input.pump.params.ratedSpeed.value;
  const system = buildSystem(
    model,
    unpackValues(JSON.stringify([["pump", "minimalSpeed", ratedSpeed]])),
  );
  expect(system.input.pump.minimalSpeed).toBe(ratedSpeed);

  const points = systemGraphData(system).points;
  expect(points.length).toBeGreaterThan(0);
  for (const point of points) {
    expect(Number.isFinite(point.speed)).toBe(true);
    expect(Number.isFinite(point.torque)).toBe(true);
  }
});
