import { getApplicationType } from "./application";
import { CandidatesType, ComponentsType } from "./component";
import { findTypeSpeedTorque } from "./emachine-sizing";
import { FConverterVoltageTypes } from "./fconverter-types";
import { FcVoltage, FcVoltageY, findFcVoltageY } from "./fconverter-voltage";
import { largestStageTorque } from "./gearbox-sizing";
import {
  createMechanism,
  getTrafoRatio,
  withCandidates,
  withGearbox,
} from "./sizing";
import { getModel, System } from "./system";
import { findVoltageY } from "./voltage";

export type NoCandidateReasons = Partial<Record<keyof CandidatesType, string>>;

// Explains, for display only, why a component has no candidates. Each
// specific reason is given only when its condition holds; otherwise the
// reason is general.
export function explainNoCandidates(system: System): NoCandidateReasons {
  try {
    return explain(system);
  } catch {
    return {};
  }
}

function explain(system: System): NoCandidateReasons {
  const { candidates, components } = system;
  const input = system.input as Record<string, any>;
  const reasons: NoCandidateReasons = {};
  const trafoRatio = getTrafoRatio(system);
  let mechanism = createMechanism(system);

  if (candidates.gearbox?.length === 0) {
    const required = mechanism.ratedTorque;
    const largest = largestStageTorque(input.emachine.type == "DFIM");
    reasons.gearbox =
      required > largest
        ? `No gearbox stage for the required torque of ${kNm(required)} kNm: the largest stage is ${kNm(largest)} kNm.`
        : "No gearbox stage fits the stage types and ratios.";
  }
  if (components.gearbox) {
    mechanism = withGearbox(
      mechanism,
      components.gearbox,
      getApplicationType(system.kind),
    );
  }

  if (candidates.emachine?.length === 0) {
    const derating = input.emachine.voltageDerating;
    const voltage = input.grid.voltage / derating / trafoRatio;
    const voltageY = findVoltageY(voltage);
    if (voltageY == null) {
      reasons.emachine = `The motor would need ${volts(voltage)}${deratingNote(derating)}, above the highest motor voltage (10,000 V).`;
    } else if (
      findTypeSpeedTorque(input.emachine.type, mechanism).length == 0
    ) {
      reasons.emachine = `No motor rating for ${kNm(mechanism.ratedTorque)} kNm at ${rpm(mechanism.ratedSpeed)}.`;
    } else {
      reasons.emachine =
        withAny(
          `No ${volts(voltageY.value)} motor fits`,
          blockingOptions(system, "emachine", ["gearbox"]),
          "motors",
        ) +
        (voltage < voltageY.min
          ? ` The motor must be rated for ${volts(voltage)}${deratingNote(derating)}, so the next motor voltage is ${volts(voltageY.value)}.`
          : "");
    }
  }

  // cable, converter and transformer are sized for the chosen motor
  const noMotor = (component: string) =>
    candidates.emachine?.length === 0
      ? `No motor, so no ${component} is sized.`
      : components.emachine == null
        ? `Select a motor to size the ${component}.`
        : null;

  if (candidates.cable?.length === 0) {
    reasons.cable =
      noMotor("cable") ??
      "No cable fits the motor current and the cable inputs.";
  }

  if (candidates.fconverter?.length === 0) {
    reasons.fconverter =
      noMotor("converter") ??
      (components.cable == null
        ? "No cable, so no converter is sized."
        : converterReason(
            input.fconverter.type,
            input.grid.voltage,
            input.fconverter.voltageDerating,
            trafoRatio,
            () =>
              blockingOptions(system, "fconverter", [
                "gearbox",
                "emachine",
                "cable",
              ]),
          ));
  }

  if (candidates.trafo?.length === 0) {
    reasons.trafo =
      noMotor("transformer") ??
      "No transformer fits the motor current and the transformer inputs.";
  }

  return reasons;
}

function converterReason(
  type: keyof typeof FConverterVoltageTypes,
  gridVoltage: number,
  derating: number,
  trafoRatio: number,
  blockingOptions: () => string[],
): string {
  const voltage = gridVoltage / derating / trafoRatio;
  const ranges = FcVoltage.map(findFcVoltageY).filter(
    (v): v is FcVoltageY => v != null,
  );
  const range = ranges.find((v) => v.min <= voltage && voltage <= v.max);
  const needs = `the converter must be rated for ${volts(voltage)}${deratingNote(derating)}`;

  if (range == null) {
    const below = ranges.filter((v) => v.max < voltage).pop();
    const above = ranges.find((v) => v.min > voltage);
    return (
      `No converter voltage fits: ${needs}, ` +
      (below && above
        ? `between the ${span([below])} and ${span([above])} ranges.`
        : `outside the converter voltages (${span(ranges)}).`)
    );
  }

  const supported = FConverterVoltageTypes[type];
  if (!supported.includes(range.type)) {
    return `${type} converters are for ${span(ranges.filter((v) => supported.includes(v.type)))}, and ${needs}.`;
  }

  return withAny(`No ${type} converter fits`, blockingOptions(), "converters");
}

function withAny(start: string, blocking: string[], what: string) {
  return blocking.length == 0
    ? `${start} the required rating and the inputs.`
    : `${start} with ${list(blocking)}. Setting ${blocking.length == 1 ? "it" : "any one of them"} to "any" gives ${what}.`;
}

function list(items: string[]) {
  return items.length == 1
    ? items[0]
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

// the options set by the user that, each set to "any" on its own, would give
// candidates
function blockingOptions(
  system: System,
  element: "emachine" | "fconverter",
  keep: (keyof ComponentsType)[],
): string[] {
  const params: Record<string, any> = (getModel(system.kind).input as any)[
    element
  ].params;
  const input = system.input as Record<string, any>;
  const components = Object.fromEntries(
    keep.map((k) => [k, system.components[k]]).filter(([, v]) => v != null),
  );
  return Object.entries(params)
    .filter(
      ([name, param]) =>
        param.options?.includes(null) && input[element][name] != null,
    )
    .filter(([name]) => {
      const relaxed = withCandidates({
        ...system,
        input: { ...input, [element]: { ...input[element], [name]: null } },
        components,
      } as System);
      return (relaxed.candidates[element]?.length ?? 0) > 0;
    })
    .map(([name, param]) => {
      const [label, unit] = String(param.label).split(/, (?=[^,]*$)/);
      const value = input[element][name];
      return `${label.toLowerCase()} ${value}${unit ? " " + unit : ""}`;
    });
}

function deratingNote(derating: number) {
  return derating < 1 ? ` (voltage derating ${derating.toFixed(2)})` : "";
}

function span(ranges: FcVoltageY[]) {
  const min = Math.min(...ranges.map((v) => v.min));
  const max = Math.max(...ranges.map((v) => v.max));
  return `${number(min)}–${volts(max)}`;
}

function number(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function volts(value: number) {
  return `${number(value)} V`;
}

function rpm(value: number) {
  return `${number(value)} rpm`;
}

function kNm(nm: number) {
  return (nm / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 });
}
