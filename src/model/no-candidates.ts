import { getApplicationType } from "./application";
import { CandidatesType, ComponentsType } from "./component";
import { ERatedPower } from "./emachine";
import { findTypeSpeedTorque } from "./emachine-sizing";
import { converterOptionsList } from "./fconverter";
import {
  findFcConverters,
  requiredConverterCurrent,
} from "./fconverter-sizing";
import { FConverterVoltageTypes } from "./fconverter-types";
import { FcVoltage, FcVoltageY, findFcVoltageY } from "./fconverter-voltage";
import {
  findGearboxStages,
  largestStageTorque,
  StageTorqueLimit,
} from "./gearbox-sizing";
import {
  createMechanism,
  findConverterCandidates,
  forMotor,
  getTrafoRatio,
  Mechanism,
  withCandidates,
  withGearbox,
} from "./sizing";
import { getModel, System } from "./system";
import { formatNumber, numberLocale } from "./utils";
import { findVoltageY, Voltage } from "./voltage";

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
    const allowDfim = input.emachine.type == "DFIM";
    const fits = findGearboxStages(
      input.gearbox,
      mechanism.ratedTorque,
      allowDfim,
    );
    const failed = fits[fits.length - 1];
    const stage =
      input.gearbox.numberOfStages > 1
        ? `Stage ${fits.length} (${failed.type} 1:${failed.ratio})`
        : `The ${failed.type} stage`;
    const limit = StageTorqueLimit[failed.type];
    const largest = largestStageTorque(allowDfim);
    reasons.gearbox =
      failed.stage == null && limit != null && failed.requiredTorque > limit
        ? `${stage} must carry ${kNm(failed.requiredTorque)} kNm, above the ${failed.type} stage limit of ${kNm(limit)} kNm.`
        : failed.stage == null && failed.requiredTorque > largest
          ? `${stage} must carry ${kNm(failed.requiredTorque)} kNm: the largest stage is ${kNm(largest)} kNm.`
          : "No gearbox stage fits the stage types and ratios.";
  }
  // as in sizing, the gearbox applies only when exactly one is found
  if (candidates.gearbox?.length === 1) {
    mechanism = withGearbox(
      mechanism,
      candidates.gearbox[0],
      getApplicationType(system.kind),
    );
  }

  mechanism = forMotor(mechanism, input.emachine);

  if (candidates.gearbox?.length === 0) {
    // sizing does not offer motors for a system without its gearbox
    reasons.emachine = "No gearbox, so no motor is sized.";
  } else if (candidates.emachine?.length === 0) {
    const derating = input.emachine.voltageDerating;
    const voltage = input.grid.voltage / derating / trafoRatio;
    const voltageY = findVoltageY(voltage);
    if (voltageY == null) {
      reasons.emachine = `The motor would need ${volts(voltage)}${deratingNote(derating)}, above the highest motor voltage (${volts(Voltage[Voltage.length - 1])} + 5 %).`;
    } else if (
      findTypeSpeedTorque(input.emachine.type, {
        ...mechanism,
        maximumRatedTorque: Infinity,
      }).length == 0
    ) {
      // the required power, to tell a load above the largest motor (a load
      // below the smallest one gets the smallest motor)
      const power = (mechanism.ratedTorque * mechanism.ratedSpeed) / 9550;
      const largest = ERatedPower[ERatedPower.length - 1];
      // repeated overloads need more than the load the user entered
      const heated = (mechanism.overloadHeating ?? 1) > 1;
      reasons.emachine =
        `No motor rating for ${torque(mechanism.ratedTorque)}${heated ? " (including the heating of the overloads)" : ""} at ${rpm(mechanism.ratedSpeed)}` +
        (power > largest
          ? `: the ${heated ? "required power" : "load"} (${kW(power)}) is above the largest motor, ${number(largest)} kW.`
          : ".");
    } else if (onlyDfimWithOtherProtection(system)) {
      reasons.emachine =
        "Only a DFIM fits, and DFIM is not offered with IP21/23 protection. Choose IP54/55.";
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
      (candidates.cable?.length === 0
        ? "No cable, so no converter is sized."
        : components.cable == null
          ? "Select a cable to size the converter."
          : (cableLossReason(system, mechanism) ??
            converterReason(
              () => converterCurrent(system, mechanism),
              input.fconverter.type,
              components.emachine!.type,
              input.grid.voltage,
              input.fconverter.voltageDerating,
              trafoRatio,
              input.trafo != null,
              () =>
                blockingOptions(system, "fconverter", [
                  "gearbox",
                  "emachine",
                  "cable",
                ]),
            )));
  }

  if (candidates.trafo?.length === 0) {
    reasons.trafo =
      noMotor("transformer") ??
      "No transformer fits the motor current and the transformer inputs.";
  }

  return reasons;
}

function converterReason(
  current: () => { needed: number; largest: number } | null,
  type: keyof typeof FConverterVoltageTypes,
  emachineType: keyof typeof converterOptionsList,
  gridVoltage: number,
  derating: number,
  trafoRatio: number,
  hasTrafo: boolean,
  blockingOptions: () => string[],
): string {
  const allowed = converterOptionsList[emachineType];
  if (!allowed.includes(type)) {
    return `${type} converters are not used with ${emachineType} motors, only ${list([...allowed])}.`;
  }

  const voltage = gridVoltage / derating / trafoRatio;
  const ranges = FcVoltage.map(findFcVoltageY).filter(
    (v): v is FcVoltageY => v != null,
  );
  const range = ranges.find((v) => v.min <= voltage && voltage <= v.max);
  const needs = `the converter must be rated for ${volts(voltage)}${deratingNote(derating)}`;

  // systems without a transformer offer only low-voltage converters; the grid
  // voltage, not the derated one, as derating is solved otherwise
  const lowVoltageMax = ranges.filter((v) => v.type == "LV").pop()!.max;
  const noTrafo =
    !hasTrafo && gridVoltage > lowVoltageMax
      ? ` Without a transformer only low-voltage converters (up to ${volts(lowVoltageMax)}) are offered; for this grid choose a system with a transformer.`
      : "";

  if (range == null) {
    const below = ranges.filter((v) => v.max < voltage).pop();
    const above = ranges.find((v) => v.min > voltage);
    return (
      `No converter voltage fits: ${needs}, ` +
      (below && above
        ? `between the ${span([below])} and ${span([above])} ranges.`
        : `outside the converter voltages (${span(ranges)}).`) +
      noTrafo
    );
  }

  const supported = FConverterVoltageTypes[type];
  if (!supported.includes(range.type)) {
    return `${type} converters are for ${span(ranges.filter((v) => supported.includes(v.type)))}, and ${needs}.${noTrafo}`;
  }

  const blocking = blockingOptions();
  const amps = blocking.length == 0 ? current() : null;
  if (amps != null && amps.needed > amps.largest) {
    return `No ${type} converter carries the current: it must carry ${number(amps.needed)} A for this motor, and the largest one for ${volts(voltage)} carries ${number(amps.largest)} A. Choose another motor.${noTrafo}`;
  }
  return withAny(`No ${type} converter fits`, blocking, "converters");
}

// the current the converter must carry for the chosen motor and cable, and the
// most that a converter of the chosen type and voltage carries
function converterCurrent(
  system: System,
  mechanism: Mechanism,
): { needed: number; largest: number } | null {
  const { emachine, cable } = system.components;
  const applicationType = getApplicationType(system.kind);
  const all = findFcConverters(
    system.input.grid.voltage,
    cable!.efficiency100,
    { ...system.input.fconverter, ratedPower: null, mounting: null },
    emachine!.workingCurrent,
    getTrafoRatio(system),
    applicationType,
    mechanism.currentK,
    emachine!.type,
    false,
  );
  if (all.length == 0) {
    return null;
  }
  return {
    needed: requiredConverterCurrent(
      applicationType,
      cable!.efficiency100,
      system.input.fconverter.overallCurrentDerating,
      emachine!.workingCurrent,
      mechanism.currentK,
      emachine!.type,
    ),
    largest: Math.max(
      ...all.map((fc) => (mechanism.currentK ? fc.currentHO : fc.currentLO)),
    ),
  };
}

// the converter current is raised by the cable losses: when converters fit
// with a lossless cable, the cable is the reason
function cableLossReason(system: System, mechanism: Mechanism): string | null {
  const { emachine, cable } = system.components;
  if (
    cable!.efficiency100 >= 100 ||
    findConverterCandidates(system, mechanism, emachine!, 100).length == 0
  ) {
    return null;
  }
  return `No converter fits because of the cable losses: the cable efficiency is only ${percent(cable!.efficiency100)}, so the cable is too long for this motor current and voltage.`;
}

function percent(value: number) {
  return `${value.toLocaleString(numberLocale(), { maximumSignificantDigits: 3 })} %`;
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
// DFIM are not offered with IP21/23, and protection has no "any" option
function onlyDfimWithOtherProtection(system: System): boolean {
  const input = system.input as Record<string, any>;
  if (input.emachine.type != null || input.emachine.protection != "IP21/23") {
    return false;
  }
  const components = system.components.gearbox
    ? { gearbox: system.components.gearbox }
    : {};
  const relaxed = withCandidates({
    ...system,
    input: { ...input, emachine: { ...input.emachine, protection: "IP54/55" } },
    components,
  } as System);
  const found = relaxed.candidates.emachine ?? [];
  return found.length > 0 && found.every((em) => em.type == "DFIM");
}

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
      return `${label[0].toLowerCase()}${label.slice(1)} ${value}${unit ? " " + unit : ""}`;
    });
}

function deratingNote(derating: number) {
  return derating < 1 ? ` (voltage derating ${formatNumber(derating, 2)})` : "";
}

function span(ranges: FcVoltageY[]) {
  const min = Math.min(...ranges.map((v) => v.min));
  const max = Math.max(...ranges.map((v) => v.max));
  return `${number(min)}–${volts(max)}`;
}

function number(value: number) {
  return value.toLocaleString(numberLocale(), { maximumFractionDigits: 0 });
}

function volts(value: number) {
  return `${number(value)} V`;
}

function rpm(value: number) {
  return `${number(value)} rpm`;
}

function kNm(nm: number) {
  return (nm / 1000).toLocaleString(numberLocale(), {
    maximumFractionDigits: 1,
  });
}

// Nm below 1 kNm, so that small loads do not show as "0 kNm"
function torque(nm: number) {
  return nm < 1000
    ? `${nm.toLocaleString(numberLocale(), { maximumSignificantDigits: 3 })} Nm`
    : `${kNm(nm)} kNm`;
}

function kW(kw: number) {
  return `${kw.toLocaleString(numberLocale(), { maximumSignificantDigits: 3 })} kW`;
}
