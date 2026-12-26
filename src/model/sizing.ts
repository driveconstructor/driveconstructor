import { ApplicationType, getApplicationType } from "./application";
import { CableComponent, CableComponentModel } from "./cable-component";
import { findCableComponent } from "./cable-sizing";
import { CandidatesType, ComponentsType } from "./component";
import { Conveyor } from "./conveyor";
import { ConveyorFc } from "./conveyor-system";
import { DFIM_MAX_SLIP } from "./dfim";
import { EfficiencyClass, EMachine, EMachineCoolingType } from "./emachine";
import {
  EMachineComponent,
  EMachineComponentModel,
} from "./emachine-component";
import { findEmCandidates, findTypeSpeedTorque } from "./emachine-sizing";
import { converterOptionsList } from "./fconverter";
import {
  FConverterComponent,
  FConverterComponentModel,
} from "./fconverter-component";
import { findFcConverters } from "./fconverter-sizing";
import { GearboxComponent, GearboxComponentModel } from "./gearbox-component";
import { findGearbox } from "./gearbox-sizing";
import { Grid } from "./grid";
import { getCurrentK, overloadHeating } from "./mechanism-params";
import { PumpFc, PumpFcTr, PumpGbFc, PumpGbFcTr } from "./pump-system";
import { updateSystem } from "./store";
import { System } from "./system";
import { SystemParamsType } from "./system-params";
import { TrafoComponent, TrafoComponentModel } from "./trafo-component";
import { findTrafoCandidates } from "./trafo-sizing";
import { haveSameContent } from "./utils";
import { verifySystem } from "./verify";
import { findVoltageY } from "./voltage";
import { Winch } from "./winch";
import { WinchFc } from "./winch-system";
import { WindFc } from "./wind-system";

export type Mechanism = {
  ratedSpeed: number;
  ratedTorque: number;
  powerOnShaft: number;
  minimalSpeed: number;
  torqueOverload: number | null;
  ratedMinimalSpeed: number | null;
  currentK: number | null;
  // how much more the motor heats up because of repeated overloads, as a
  // factor on the torque (1 if not given)
  overloadHeating?: number;
  // the largest rated torque offered: a motor is not oversized more than
  // 1 / 0.6 (set by forMotor; otherwise ratedTorque / 0.6)
  maximumRatedTorque?: number;
};

function efficiencyClass(em: EMachineComponent): number {
  return em.efficiencyClass == null
    ? EfficiencyClass.length
    : EfficiencyClass.indexOf(em.efficiencyClass);
}

function distinctEmBySecondaryParams(emachines: EMachineComponent[]) {
  const grouping = Object.groupBy(emachines, (em) =>
    [
      em.ratedSynchSpeed,
      em.cooling,
      em.protection,
      em.frameMaterial,
      em.mounting,
      em.type,
    ].join("-"),
  );
  return Object.entries(grouping)
    .flatMap(
      ([_, v]) =>
        v?.sort(
          (a, b) =>
            efficiencyClass(a) - efficiencyClass(b) ||
            a.ratedSynchSpeed - b.ratedSynchSpeed ||
            a.ratedPower - b.ratedPower,
        )[0],
    )
    .filter((v) => typeof v != "undefined")
    .sort((a, b) => a.ratedSynchSpeed - b.ratedSynchSpeed);
}

export function createMechanism(system: System): Mechanism {
  if (
    system.kind == "pump-fc" ||
    system.kind == "pump-fc-tr" ||
    system.kind == "pump-gb-fc" ||
    system.kind == "pump-gb-fc-tr"
  ) {
    const input = system.input as (
      PumpFc | PumpFcTr | PumpGbFc | PumpGbFcTr
    )["input"];
    return {
      ratedSpeed: input.pump.ratedSpeed,
      ratedTorque: input.pump.ratedTorque,
      powerOnShaft: input.pump.powerOnShaft,
      minimalSpeed: input.pump.minimalSpeed,
      ratedMinimalSpeed:
        input.emachine.cooling == "IC411" &&
        input.pump.type == "positive displacement"
          ? input.pump.minimalSpeed
          : null,
      torqueOverload: input.pump.torqueOverload,
      currentK: null,
    };
  } else if (
    system.kind == "wind-fc" ||
    system.kind == "wind-gb-fc" ||
    system.kind == "wind-fc-tr" ||
    system.kind == "wind-gb-fc-tr"
  ) {
    const input = system.input as WindFc["input"];

    return {
      ratedSpeed: input.wind.ratedSpeed,
      // kNm => Nm
      ratedTorque: input.wind.ratedTorque * 1000,
      powerOnShaft: input.wind.powerOnShaft,
      minimalSpeed: 0,
      ratedMinimalSpeed: input.wind.ratedSpeedOfBlades,
      torqueOverload: null,
      currentK: null,
    };
  } else if (
    system.kind == "winch-fc" ||
    system.kind == "winch-gb-fc" ||
    system.kind == "winch-fc-tr" ||
    system.kind == "winch-gb-fc-tr"
  ) {
    const input = system.input as WinchFc["input"];
    return createWinchOrConveyor(input.winch, input.emachine.cooling);
  } else if (
    system.kind == "conveyor-fc" ||
    system.kind == "conveyor-gb-fc" ||
    system.kind == "conveyor-fc-tr" ||
    system.kind == "conveyor-gb-fc-tr"
  ) {
    const input = system.input as ConveyorFc["input"];
    return createWinchOrConveyor(input.conveyor, input.emachine.cooling);
  } else {
    throw new Error("Unsupported type");
  }
}

function createWinchOrConveyor(
  input: Winch | Conveyor,
  cooling: EMachineCoolingType,
) {
  const currentK = getCurrentK(input);

  return {
    ratedSpeed: input.ratedSpeed,
    // the thermally equivalent torque for the duty
    ratedTorque: input.ratedTorque * 1000 * input.dutyCorrection,
    powerOnShaft: input.powerOnShaft,
    minimalSpeed: input.minimalSpeed,
    // as for pumps: only a self-ventilated (IC411) motor loses its cooling at
    // low speed; IC416 and IC71W keep it (textbook, Electric machines, Fig.
    // 12, for IC416; A. Matveev, 2026-12-25, for both)
    ratedMinimalSpeed: cooling == "IC411" ? input.minimalSpeed : null,
    torqueOverload: input.torqueOverload * 1000,
    currentK,
    overloadHeating: overloadHeating(input),
  };
}

// The mechanism carries the load torque: the gearbox is sized for it. The
// motor must be rated for that torque, with the heating of repeated overloads,
// divided by its derating (altitude and ambient temperature), which can be
// above or below 100 %. The peak of the overload is checked apart, against the
// overload capability of the motor (findEmCandidates). The limit on
// oversizing stays with the larger of the two, so a derating above 100 %
// (below 40 °C) does not leave out motors that are larger for another
// reason (starting torque, low speed, a medium-voltage motor).
export function forMotor(mechanism: Mechanism, emachine: EMachine): Mechanism {
  const heatingTorque =
    mechanism.ratedTorque * (mechanism.overloadHeating ?? 1);
  const ratedTorque = heatingTorque / emachine.overallTorqueDerating;
  return {
    ...mechanism,
    ratedTorque,
    maximumRatedTorque: Math.max(heatingTorque, ratedTorque) / 0.6,
  };
}

function findEMachineCandidates(
  emachine: EMachine,
  grid: Grid,
  mechanism: Mechanism,
  trafoRatio: number,
  system: System,
): EMachineComponent[] {
  const supplyVoltage = grid.voltage / trafoRatio;
  const voltageY = findVoltageY(supplyVoltage / emachine.voltageDerating);
  if (voltageY == null) {
    return [];
  }

  const catalog = (m: Mechanism) =>
    findEmCandidates(
      emachine,
      findTypeSpeedTorque(emachine.type, m),
      voltageY,
      supplyVoltage,
      m.torqueOverload,
      system,
    );

  let candidates = catalog(mechanism);
  if (candidates.length == 0) {
    // Every motor that fits is larger than the limit on oversizing allows:
    // offer the closest one of each type and speed instead of none. A.
    // Matveev, 2026-12-24: "The closest suitable motor shouldn't be rejected
    // because it is too large."
    candidates = closestOfEachTypeAndSpeed(
      catalog({ ...mechanism, maximumRatedTorque: Infinity }),
    );
  }

  return distinctEmBySecondaryParams(candidates);
}

function closestOfEachTypeAndSpeed(
  candidates: EMachineComponent[],
): EMachineComponent[] {
  const key = (c: EMachineComponent) => `${c.type} ${c.ratedSynchSpeed}`;
  const smallest = new Map<string, number>();
  for (const c of candidates) {
    const found = smallest.get(key(c));
    if (found == null || c.ratedPower < found) {
      smallest.set(key(c), c.ratedPower);
    }
  }
  return candidates.filter((c) => c.ratedPower == smallest.get(key(c)));
}

// keeps a selected component only if it is still one of the candidates, so a
// new upstream choice (for example another motor) clears choices that no
// longer fit it
function keepSelection(
  components: ComponentsType,
  name: keyof ComponentsType,
  candidates: unknown[],
): ComponentsType {
  const selected = components[name];
  if (selected == null) {
    return components;
  }
  const json = JSON.stringify(selected);
  if (candidates.some((c) => JSON.stringify(c) == json)) {
    return components;
  }
  const { [name]: _, ...rest } = components;
  return rest;
}

export function getTrafoRatio(system: System): number {
  return system.kind == "pump-fc-tr" ||
    system.kind == "pump-gb-fc-tr" ||
    system.kind == "wind-fc-tr" ||
    system.kind == "wind-gb-fc-tr" ||
    system.kind == "winch-fc-tr" ||
    system.kind == "winch-gb-fc-tr" ||
    system.kind == "conveyor-fc-tr" ||
    system.kind == "conveyor-gb-fc-tr"
    ? system.input.trafo.ratio
    : 1;
}

// the mechanism as seen by the motor, on the input side of the gearbox
export function withGearbox(
  mechanism: Mechanism,
  gearbox: GearboxComponent,
  applicationType: ApplicationType,
): Mechanism {
  const gearRatio = gearbox.gearRatio;
  const gearEfficiency = gearbox.efficiency100;
  const K =
    applicationType == "wind"
      ? (gearRatio * 100) / gearEfficiency
      : (gearRatio * gearEfficiency) / 100;

  return {
    ...mechanism,
    ratedSpeed: mechanism.ratedSpeed * gearRatio,
    minimalSpeed: mechanism.minimalSpeed * gearRatio,
    ratedTorque: mechanism.ratedTorque / K,
    ratedMinimalSpeed:
      mechanism.ratedMinimalSpeed == null
        ? null
        : mechanism.ratedMinimalSpeed * gearRatio,
    torqueOverload:
      mechanism.torqueOverload == null
        ? null
        : mechanism.torqueOverload / gearRatio,
  };
}

export function withCandidates(system: System): System {
  const applicationType: ApplicationType = getApplicationType(system.kind);

  let candidates: CandidatesType = { ...system.candidates };
  let components: ComponentsType = { ...system.components };
  let required: string[] = [];

  let mechanism = createMechanism(system);
  const trafoRatio = getTrafoRatio(system);

  if (
    system.kind == "pump-gb-fc" ||
    system.kind == "pump-gb-fc-tr" ||
    system.kind == "wind-gb-fc" ||
    system.kind == "wind-gb-fc-tr" ||
    system.kind == "winch-gb-fc" ||
    system.kind == "winch-gb-fc-tr" ||
    system.kind == "conveyor-gb-fc" ||
    system.kind == "conveyor-gb-fc-tr"
  ) {
    required.push(GearboxComponentModel.kind);
    const gearbox = findGearbox(
      system.input.gearbox,
      mechanism.ratedTorque,
      system.input.emachine.type == "DFIM",
    );
    candidates = { ...candidates, gearbox };

    if (gearbox.length == 1) {
      mechanism = withGearbox(mechanism, gearbox[0], applicationType);
      components = { ...components, gearbox: gearbox[0] };
    }
  }

  // without a gearbox the machine would be sized for the wrong speed and
  // torque, so a geared system with no gearbox candidate stops here
  const noGearbox = candidates.gearbox?.length === 0;
  const emachine = noGearbox
    ? []
    : findEMachineCandidates(
        system.input.emachine,
        system.input.grid,
        forMotor(mechanism, system.input.emachine),
        trafoRatio,
        system,
      );
  if (emachine.length == 1) {
    components = { ...components, emachine: emachine[0] };
  }
  candidates = { ...candidates, emachine };

  let cable: CableComponent[] = [];
  if (components.emachine) {
    cable = findCableComponent(
      system.input.cable,
      components.emachine,
      system.input.emachine.altitude,
    );
    if (cable.length == 1) {
      components = { ...components, cable: cable[0] };
    }
  }
  components = keepSelection(components, "cable", cable);
  candidates = { ...candidates, cable };

  let fconverter: FConverterComponent[] = [];
  if (components.emachine && components.cable) {
    fconverter = findConverterCandidates(
      system,
      mechanism,
      components.emachine,
      components.cable.efficiency100,
    );
    if (fconverter.length == 1) {
      components = { ...components, fconverter: fconverter[0] };
    }
  }
  components = keepSelection(components, "fconverter", fconverter);
  candidates = { ...candidates, fconverter };

  if (
    system.kind == "pump-fc-tr" ||
    system.kind == "pump-gb-fc-tr" ||
    system.kind == "wind-fc-tr" ||
    system.kind == "wind-gb-fc-tr" ||
    system.kind == "winch-fc-tr" ||
    system.kind == "winch-gb-fc-tr" ||
    system.kind == "conveyor-fc-tr" ||
    system.kind == "conveyor-gb-fc-tr"
  ) {
    required.push(TrafoComponentModel.kind);
    let trafo: TrafoComponent[] = [];
    if (components.emachine) {
      trafo = findTrafoCandidates(
        system.input.trafo,
        components.emachine,
      ).slice(0, 1);
    }
    if (trafo.length > 0) {
      components = { ...components, trafo: trafo[0] };
    } else {
      // no transformer fits: the system stays incomplete instead of failing
      const { trafo: _, ...rest } = components;
      components = rest;
    }

    candidates = { ...candidates, trafo };
  }

  const calculated = haveSameContent(Object.keys(components), [
    ...required,
    EMachineComponentModel.kind,
    CableComponentModel.kind,
    FConverterComponentModel.kind,
  ])
    ? calculateParams(components, system.input.grid.shortCircuitPower)
    : null;

  // results that fail a check are not shown; the problems say why
  const problems = calculated ? verifySystem(components, calculated) : [];
  const params = problems.length == 0 ? calculated : null;

  return updateSystem({
    ...system,
    candidates,
    components,
    params,
    problems: problems.length == 0 ? undefined : problems,
  });
}

// the converters for a chosen motor and cable efficiency; also used to tell
// whether the cable losses are why no converter fits
export function findConverterCandidates(
  system: System,
  mechanism: Mechanism,
  emachine: EMachineComponent,
  cableEfficiency100: number,
): FConverterComponent[] {
  const candidates = findFcConverters(
    system.input.grid.voltage,
    cableEfficiency100,
    system.input.fconverter,
    emachine.workingCurrent,
    getTrafoRatio(system),
    getApplicationType(system.kind),
    mechanism.currentK,
    emachine.type,
  );
  const allowedTypes = converterOptionsList[emachine.type];
  return distinctFcByMounting(
    candidates.filter((fc) => allowedTypes.includes(fc.type)),
  );
}

function distinctFcByMounting(fconverter: FConverterComponent[]) {
  const grouping = Object.groupBy(fconverter, (fc) => fc.mounting);
  return Object.entries(grouping)
    .flatMap(([_, v]) => v?.sort((a, b) => a.currentLO - b.currentLO)[0])
    .filter((v) => typeof v != "undefined");
}

function calculateParams(
  components: ComponentsType,
  shortCircuitPower: number,
): SystemParamsType {
  type ComponentType = Exclude<ComponentsType[keyof ComponentsType], undefined>;

  function apply(func: (v: ComponentType) => number) {
    return Object.entries(components).map(([_, v]) => func(v));
  }

  function sum(func: (v: ComponentType) => number) {
    return apply(func).reduce((a, b) => a + b, 0);
  }

  function getEfficiency(
    component:
      | {
          efficiency100: number;
          efficiency75?: number;
          efficiency50?: number;
          efficiency25?: number;
        }
      | undefined,
    load: number,
  ): number {
    if (component == null) {
      return 1;
    }

    const partialEfficiency =
      load === 75
        ? component.efficiency75
        : load === 50
          ? component.efficiency50
          : load === 25
            ? component.efficiency25
            : component.efficiency100;
    return (partialEfficiency ?? component.efficiency100) / 100;
  }

  function multiply(func: (v: ComponentType) => number, base = 1, load = 100) {
    if (components.emachine?.type === "DFIM") {
      const gbEff = getEfficiency(components.gearbox, load);
      const emEff = getEfficiency(components.emachine, load);
      const cbEff = getEfficiency(components.cable, 100);
      const tfEff = getEfficiency(components.trafo, 100);
      const fcEff =
        1 -
        DFIM_MAX_SLIP +
        DFIM_MAX_SLIP * getEfficiency(components.fconverter, load);

      return gbEff * fcEff * emEff * cbEff * tfEff * 100;
    }
    return apply(func).reduce((a, b) => (a * b) / base, 1) * base;
  }

  return {
    price: sum((v) => v.price),
    efficiency100: multiply((v) => v.efficiency100, 100, 100),
    efficiency75: multiply(
      (v) =>
        typeof v.efficiency75 == "undefined" ? v.efficiency100 : v.efficiency75,
      100,
      75,
    ),
    efficiency50: multiply(
      (v) =>
        typeof v.efficiency50 == "undefined" ? v.efficiency100 : v.efficiency50,
      100,
      50,
    ),
    efficiency25: multiply(
      (v) =>
        typeof v.efficiency25 == "undefined" ? v.efficiency100 : v.efficiency25,
      100,
      25,
    ),
    volume: sum((v) => (typeof v.volume == "undefined" ? 0 : v.volume)),
    footprint: sum((v) =>
      typeof v.footprint == "undefined" ? 0 : v.footprint,
    ),
    weight: sum((v) => (typeof v.weight == "undefined" ? 0 : v.weight)),
    thdU:
      components.fconverter && components.trafo
        ? thdU(components.fconverter, components.trafo, shortCircuitPower)
        : null,
    thdI:
      components.fconverter && components.trafo
        ? thdI(components.fconverter, components.trafo)
        : null,
  };
}

function thdU(
  fconverter: FConverterComponent,
  trafo: TrafoComponent,
  shortCircuitPower: number,
): number | null {
  // THD(u) in % ≈ K / SCR at the converter's supply terminals (transformer LV
  // side). SCR = short-circuit power there / converter power; the grid and
  // the transformer impedance in series limit the short-circuit power.
  const gridSsc = shortCircuitPower * 1000; // kVA
  const trafoSsc = trafo.ratedPower / (trafo.impedance / 100); // kVA
  const lvSsc = 1 / (1 / gridSsc + 1 / trafoSsc);
  const scr = lvSsc / fconverter.ratedPower;

  if (fconverter.type == "2Q-2L-VSC-6p") {
    return 200 / scr;
  }

  if (fconverter.type == "2Q-2L-VSC-12p" && trafo.typeIII == "3-winding") {
    return 120 / scr;
  }

  // 4Q (AFE): the lowest distortion of the three, in proportion to its
  // current distortion (5 % against 15 % for 12-pulse: 120 × 5 / 15 = 40)
  if (fconverter.type == "4Q-2L-VSC" && trafo.typeIII == "2-winding") {
    return 40 / scr;
  }

  return null;
}

function thdI(
  fconverter: FConverterComponent,
  trafo: TrafoComponent,
): number | null {
  if (fconverter.type === "2Q-2L-VSC-6p" && trafo.typeIII === "2-winding") {
    return 28;
  }

  if (fconverter.type === "2Q-2L-VSC-12p" && trafo.typeIII === "3-winding") {
    return 15;
  }

  if (fconverter.type === "4Q-2L-VSC" && trafo.typeIII === "2-winding") {
    return 5;
  }

  return null;
}
