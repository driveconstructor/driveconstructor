import { expect, test } from "@jest/globals";
import {
  chartInKNm,
  chartNumber,
  chartPoint,
  systemGraphData,
} from "../graph-data";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("a small pump's load curve is smooth, not rounded into steps", () => {
  const model = getModel("pump-fc");
  const system = updateParam(
    model,
    { ...buildSystem(model), element: "pump" },
    "flow",
    1,
  );
  const data = systemGraphData(system);
  const kN = chartInKNm(data);
  const torques = data.points.map((p) => chartPoint(p.speed, p.torque, kN).y);

  expect(kN).toBe(false);
  // a pump's torque grows with speed squared: every point is above the last
  for (let i = 1; i < torques.length; i++) {
    expect(torques[i]).toBeGreaterThan(torques[i - 1]);
  }
});

test("the tooltip keeps a decimal for slow speeds and small torques", () => {
  expect(chartNumber(12.54)).toBe("12.5"); // wind turbine blades, rpm
  expect(chartNumber(1449.6)).toBe("1,450");
});
