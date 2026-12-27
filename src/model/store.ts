import { withCandidates } from "./sizing";
import {
  customizeModel,
  getModel,
  System,
  SystemModel,
  SystemParam,
} from "./system";
import { isOutOfRange } from "./utils";

const prefix = "dc-v1.system.";
const draft_prefix = "draft_";

export function getSystem(id: string): System {
  const system = findSystem(id);
  if (system == null) {
    throw new Error("System is not found: " + id);
  }
  return system;
}

// the stored system with this id, or null when this browser has none (a
// deleted system, or a link to one saved in another browser)
export function findSystem(id: string): System | null {
  const json = localStorage.getItem(prefix + id);
  return json ? recalculate(JSON.parse(json)) : null;
}

// A DFIM is no longer offered with the SCHB converter, so a system saved with
// it gets a converter type that is. Other saved inputs stay as they are, also
// those no longer offered (an old filter): they can still be sized.
function withDfimConverter(saved: System): System {
  const { emachine, fconverter } = saved.input;
  return emachine.type == "DFIM" && fconverter.type == "4Q-ML-SCHB-VSC"
    ? reconcileCustomizedOptions(getModel(saved.kind), saved)
    : saved;
}

// the id of a topology's unsaved draft, e.g. draft_pump-fc
export function draftId(kind: string) {
  return draft_prefix + kind;
}

// sizes a saved system again with the current model, so its results follow
// model fixes. The chosen components are picked again in order by
// designation (the same product, with recalculated values); a choice that is
// no longer a candidate ends the selection there. The saved time is kept.
function roundedPowerName(designation: string) {
  const parts = designation.split("-");
  parts[1] = Number(parts[1]).toFixed(0);
  return parts.join("-");
}

function recalculate(saved: System): System {
  try {
    let system = withCandidates({
      ...withDfimConverter(saved),
      components: {},
    });
    for (const name of [
      "gearbox",
      "emachine",
      "cable",
      "fconverter",
      "trafo",
    ]) {
      const chosen = (saved.components as any)[name];
      if (chosen == null || (system.components as any)[name] != null) {
        continue; // not chosen, or the only candidate
      }
      const same = ((system.candidates as any)[name] ?? []).find(
        (c: { designation: string; ratedPower?: number }) =>
          c.designation == chosen.designation ||
          // motors saved before 2026-12-25 had the power rounded ("IM-2-…"
          // for 1.5 and 2.2 kW): the rounded name and the same power
          (name == "emachine" &&
            c.ratedPower == chosen.ratedPower &&
            roundedPowerName(c.designation) == chosen.designation),
      );
      if (same == null) {
        break;
      }
      system = withCandidates({
        ...system,
        components: { ...system.components, [name]: same },
      });
    }
    return { ...system, timeUpdated: saved.timeUpdated };
  } catch {
    return saved;
  }
}

export function updateSystem(system: System): System {
  return { ...system, timeUpdated: Date.now() };
}

export function saveSystem(system: System) {
  localStorage.setItem(prefix + system.id, JSON.stringify(system));
}

export function saveSystems(systems: System[]) {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(prefix))
    .map((k) => k.substring(prefix.length))
    .filter((id) => !id.startsWith(draft_prefix))
    // delete non-matching
    .filter((id) => !systems.map((s) => s.id).includes(id))
    .forEach(deleteSystem);
  systems.forEach(saveSystem);
}

export type SystemContextType = {
  model: SystemModel;
  system: System;
};

export function updateSystemInput(
  model: SystemModel,
  input: Record<string, any>,
) {
  // update functional values
  return Object.entries(model.input).reduce((a, [e, p]) => {
    return {
      ...a,
      [e]: Object.entries(p.params).reduce((b, [k, v]) => {
        return {
          ...b,
          [k]: typeof v.value == "function" ? v.value(b, input) : input[e][k],
        };
      }, {}),
    };
  }, {});
}

export type OverrideFunction = (e: string, p: string, v: any) => any;

// values from a shared link are not checked by the input fields: keep the
// default for calculated parameters and for values that are not numbers;
// ranges are checked later, against the customized model (see withinRanges)
function isValid(param: SystemParam, value: unknown): boolean {
  if (typeof param.value == "function") {
    return value === param.value;
  }
  if (param.type != "number" || param.options != null) {
    return true;
  }
  return (
    (typeof value == "number" && Number.isFinite(value)) ||
    value === param.value
  );
}

// replaces numbers that are out of range with the default; ranges can depend
// on other inputs (a worm stage allows other ratios than a helical one), so
// this uses the model customized for the system
function withinRanges(model: SystemModel, input: any): any {
  return Object.fromEntries(
    Object.entries(input).map(([e, values]: [string, any]) => [
      e,
      Object.fromEntries(
        Object.entries(values).map(([k, value]) => {
          const param = model.input[e]?.params[k];
          const outOfRange =
            param?.type == "number" &&
            param.options == null &&
            typeof value == "number" &&
            isOutOfRange(value, param.range);
          return [k, outOfRange ? param.value : value];
        }),
      ),
    ]),
  );
}

function initSystemInput(model: SystemModel, override?: OverrideFunction) {
  // initialize with default values
  return Object.entries(model.input).reduce((a, [e, p]) => {
    return {
      ...a,
      [e]: Object.entries(p.params).reduce((b, [k, v]) => {
        const value =
          typeof override == "undefined" ? v.value : override(e, k, v.value);
        return { ...b, [k]: isValid(v, value) ? value : v.value };
      }, {}),
    };
  }, {});
}

export function reconcileOptions(model: SystemModel, system: System): System {
  let input = system.input;

  for (const [elementName, elementModel] of Object.entries(model.input)) {
    const elementInput = input[elementName];
    if (elementInput == null) {
      continue;
    }

    let updatedElementInput = elementInput;
    for (const [paramName, paramModel] of Object.entries(elementModel.params)) {
      const options = paramModel.options;
      if (
        options == null ||
        options.length == 0 ||
        options.includes(elementInput[paramName])
      ) {
        continue;
      }

      if (updatedElementInput === elementInput) {
        updatedElementInput = { ...elementInput };
      }
      updatedElementInput[paramName] = options[0];
    }

    if (updatedElementInput !== elementInput) {
      if (input === system.input) {
        input = { ...system.input };
      }
      input[elementName] = updatedElementInput;
    }
  }

  return input === system.input ? system : ({ ...system, input } as System);
}

function reconcileCustomizedOptions(
  baseModel: SystemModel,
  initialSystem: System,
): System {
  let system = initialSystem;

  for (let pass = 0; pass < 10; pass++) {
    const reconciled = reconcileOptions(
      customizeModel(baseModel, system),
      system,
    );
    if (reconciled === system) {
      return system;
    }
    system = reconciled;
  }

  throw new Error("Input option reconciliation did not stabilize");
}

export function createSystem(
  model: SystemModel,
  override?: OverrideFunction,
): System {
  const system = buildSystem(model, override);
  saveSystem(system);
  return system;
}

// builds and sizes a new draft system without persisting it;
// only model.kind is used: the system is built from the base model of that kind
export function buildSystem(
  model: SystemModel,
  override?: OverrideFunction,
): System {
  return withCandidates(buildUnsized(model, override));
}

// a new draft system before sizing: set its inputs with setParam, then size it
// once with withCandidates
export function buildUnsized(
  model: SystemModel,
  override?: OverrideFunction,
): System {
  const baseModel = getModel(model.kind);
  const kind = baseModel.kind;
  const input = updateSystemInput(
    baseModel,
    initSystemInput(baseModel, override),
  );

  const id = draftId(kind);
  const result = {
    id,
    kind,
    input,
    element: Object.keys(baseModel.input)[0],
    name: "Unsaved draft",
  } as System;
  const updated = baseModel.update?.(result) ?? result;
  const reconciled = reconcileCustomizedOptions(baseModel, updated);
  const customizedModel = customizeModel(baseModel, reconciled);
  const inputWithCalculatedParams = updateSystemInput(
    customizedModel,
    withinRanges(customizedModel, reconciled.input),
  );
  return {
    ...reconciled,
    input: inputWithCalculatedParams,
  } as System;
}

// sets one input of the current element (system.element) and sizes the system
export function updateParam(
  model: SystemModel,
  system: System,
  paramName: string,
  value: any,
): System {
  return withCandidates(setParam(model, system, paramName, value));
}

// sets one input like updateParam, but does not size the system. Sizing takes
// most of the time, so to set several inputs, size once after the last one
// with withCandidates.
export function setParam(
  model: SystemModel,
  system: System,
  paramName: string,
  value: any,
): System {
  const withParamValue: System = {
    ...system,
    input: {
      ...system.input,
      [system.element]: {
        ...system.input[system.element],
        [paramName]: value,
      },
    },
  } as System;

  const withParamUpdate =
    model.input[system.element].params[paramName].update?.(
      withParamValue,
      value,
    ) ?? withParamValue;
  const withModelUpdate = model.update?.(withParamUpdate) ?? withParamUpdate;

  const baseModel = getModel(system.kind);
  const reconciled = reconcileCustomizedOptions(baseModel, withModelUpdate);
  const input = updateSystemInput(
    customizeModel(baseModel, reconciled),
    reconciled.input,
  );

  // the earlier results do not belong to the new input
  return {
    ...reconciled,
    input,
    candidates: {},
    components: {},
    params: null,
    problems: undefined,
  } as System;
}

export function createNamedSystem(oldId: string, name: string): System {
  const system = getSystem(oldId);
  const id = generateSystemId();
  const updated = { ...system, id, name };
  return updated;
}

function generateSystemId() {
  return window.crypto.randomUUID().replaceAll("-", "").substring(0, 7);
}

export function getSystems(): System[] {
  return typeof localStorage == "undefined"
    ? []
    : Object.keys(localStorage)
        .filter((k) => k.startsWith(prefix))
        .map((k) => getSystem(k.substring(prefix.length)))
        .filter((v) => !isDraft(v));
}

// unsaved drafts with the student's work, one per topology, most recently
// changed first; a draft that is still a fresh system is left out
export function getDrafts(): System[] {
  return typeof localStorage == "undefined"
    ? []
    : Object.keys(localStorage)
        .filter((k) => k.startsWith(prefix + draft_prefix))
        .map((k) => changedDraft(k.substring(prefix.length)))
        .filter((d): d is System => d != null)
        .sort((a, b) => b.timeUpdated - a.timeUpdated);
}

export function getDraft(kind: string): System | null {
  return typeof localStorage == "undefined"
    ? null
    : changedDraft(draft_prefix + kind);
}

// the draft if it differs from a new system in its inputs or its chosen
// components; null for a fresh draft and for one this version cannot read
// (a draft is never worth breaking a page for)
function changedDraft(id: string): System | null {
  try {
    const json = localStorage.getItem(prefix + id);
    if (json == null) {
      return null;
    }
    const draft = JSON.parse(json) as System;
    const fresh = buildSystem(getModel(draft.kind));
    const designations = (s: System) =>
      JSON.stringify(
        Object.entries(s.components ?? {}).map(([k, c]) => [
          k,
          (c as { designation?: string })?.designation,
        ]),
      );
    const changed =
      JSON.stringify(draft.input) != JSON.stringify(fresh.input) ||
      designations(draft) != designations(fresh);
    return changed ? recalculate(draft) : null;
  } catch {
    return null;
  }
}

export function deleteSystem(id: string) {
  localStorage.removeItem(prefix + id);
}

export function isDraft(system: System) {
  return system.id == null || system.id.startsWith(draft_prefix);
}

// a saved copy of the system as it is in memory, which may be newer than
// the stored one; it is stored before it is opened
export function duplicateSystem(system: System, name: string): System {
  const copy = updateSystem({ ...system, id: generateSystemId(), name });
  saveSystem(copy);
  return copy;
}
