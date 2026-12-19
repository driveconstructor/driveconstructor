import { getComponentModel } from "@/model/component";
import { System } from "@/model/system";

export type StepStatus = "picked" | "choose" | "waiting" | "none";

export type Step = { kind: string; title: string; status: StepStatus };

// The components of a system in sizing order, with what the student still has
// to do for each. A component without candidates is "waiting" while an earlier
// one is not picked, because its candidates depend on that choice.
export function systemProgress(system: System): {
  steps: Step[];
  next: string | null;
} {
  let blocked = false;
  const steps = Object.entries(system.candidates).map(([kind, candidates]) => {
    const picked = (system.components as Record<string, unknown>)[kind];
    const status: StepStatus = picked
      ? "picked"
      : blocked
        ? "waiting"
        : candidates.length > 0
          ? "choose"
          : "none";
    if (!picked) {
      blocked = true;
    }
    return { kind, title: String(getComponentModel(kind).title), status };
  });

  const first = steps.find((s) => s.status != "picked");
  // with every component picked, the results can still fail a check
  // (system.problems says why); then only other inputs help
  const next = system.problems
    ? "Change the inputs"
    : system.params != null || first == null
      ? null
      : first.status == "none"
        ? `No ${lower(first.title)} fits these inputs: change the inputs`
        : `Pick ${article(first.title)} ${lower(first.title)}`;
  return { steps, next };
}

function lower(title: string) {
  return title.charAt(0).toLowerCase() + title.slice(1);
}

function article(title: string) {
  return /^[aeiou]/i.test(title) ? "an" : "a";
}
