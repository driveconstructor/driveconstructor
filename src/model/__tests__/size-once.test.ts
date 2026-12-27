import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, buildUnsized, setParam, updateParam } from "../store";
import { customizeModel, getModel, SystemKind } from "../system";

type Step = [element: string, name: string, value: unknown];

const shared: Step[] = [
  ["emachine", "type", "SyRM"],
  ["emachine", "cooling", "IC416"],
  ["cable", "length", 200],
  ["grid", "voltage", 690],
];
const dfig: Step[] = [
  ["wind", "rotorDiameter", 80],
  ["gearbox", "numberOfStages", 3],
  ["gearbox", "stage3Ratio", 3],
  ["emachine", "type", "DFIM"],
  ["cable", "length", 80],
  ["trafo", "sideVoltageLV", "650-700"],
];
const cases: [SystemKind, Step[]][] = [
  ...(
    [
      "pump-fc",
      "pump-gb-fc",
      "pump-fc-tr",
      "pump-gb-fc-tr",
      "wind-fc",
      "wind-gb-fc",
      "wind-fc-tr",
      "wind-gb-fc-tr",
      "winch-fc",
      "winch-gb-fc",
      "winch-fc-tr",
      "winch-gb-fc-tr",
      "conveyor-fc",
      "conveyor-gb-fc",
      "conveyor-fc-tr",
      "conveyor-gb-fc-tr",
    ] as SystemKind[]
  ).map((kind): [SystemKind, Step[]] => [
    kind,
    // with a transformer the grid voltage is another one: keep the default
    shared.filter(([e]) => !(e == "grid" && kind.endsWith("-tr"))),
  ]),
  ["wind-gb-fc-tr", dfig],
];

test.each(cases)(
  "%s: sizing once after all inputs gives the same system",
  (kind, steps) => {
    const base = getModel(kind);
    let each = buildSystem(base);
    let once = buildUnsized(base);
    for (const [element, name, value] of steps) {
      each = { ...each, element };
      each = updateParam(customizeModel(base, each), each, name, value);
      once = { ...once, element };
      once = setParam(customizeModel(base, once), once, name, value);
      expect(once.params).toBeNull();
      expect(once.components).toEqual({});
      expect(once.input).toEqual(each.input);
    }
    const sized = withCandidates(once);
    expect({ ...sized, timeUpdated: 0 }).toEqual({ ...each, timeUpdated: 0 });
  },
);
