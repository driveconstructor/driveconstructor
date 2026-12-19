import { expect, test } from "@jest/globals";
import { explainNoCandidates } from "../no-candidates";
import { withCandidates } from "../sizing";
import { buildSystem, updateParam } from "../store";
import { getModel, System } from "../system";

// sizes a winch with the given cable length, choosing the first candidates
function sized(length: number): System {
  const model = getModel("winch-fc");
  let system = updateParam(
    model,
    { ...buildSystem(model), element: "cable" },
    "length",
    length,
  );
  for (const name of ["emachine", "cable", "fconverter"] as const) {
    const first = system.candidates[name]?.[0];
    if (first != null && system.components[name] == null) {
      system = withCandidates({
        ...system,
        components: { ...system.components, [name]: first },
      });
    }
  }
  return system;
}

test("results that are not physical are not shown, with the reason", () => {
  // 5 km of cable loses more than it carries: efficiency below 0
  const long = sized(5000);
  expect(long.params).toBeNull();
  expect(long.problems).toEqual([
    expect.stringMatching(
      /^The cable would lose .* more than the power it carries/,
    ),
  ]);

  // 3.4 km keeps a little efficiency, but no converter fits: the cable is
  // named as the reason, not the converter
  expect(explainNoCandidates(sized(3400)).fconverter).toMatch(
    /^No converter fits because of the cable losses: the cable efficiency is only 1.02 %/,
  );

  // without a cable (converter on the motor) the results stay
  const none = sized(0);
  expect(none.params).not.toBeNull();
  expect(none.problems).toBeUndefined();
});
