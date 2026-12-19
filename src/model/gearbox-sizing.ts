import { Gearbox, StageTypeAlias } from "./gearbox";
import { GearboxComponent, GearboxStageComponent } from "./gearbox-component";

// Preferred gearbox-stage input torques in Nm. This is the complete pre-DFIM
// catalogue and must remain the only catalogue used by existing machine types.
const ExistingTorque = [
  5, 10, 20, 30, 40, 60, 80, 100, 140, 180, 220, 270, 320, 370, 440, 500, 600,
  750, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 7000, 9000, 12000, 15000,
  20000, 30000, 40000, 50000, 70000, 100000, 120000, 150000, 200000, 300000,
  400000, 500000, 700000, 1000000, 1500000, 2000000, 2500000, 3000000,
];

// PR #78 extends the same preferred-number progression from 4 MNm to 70 MNm so
// large geared wind turbines can produce a gearbox candidate. These empirical
// catalogue values are exposed only after DFIM is explicitly selected; their
// engineering range remains part of the planned human validation.
const DfimExtendedTorque = [
  4000000, 5000000, 7000000, 10000000, 15000000, 20000000, 30000000, 40000000,
  50000000, 70000000,
];

// the largest stage input torque in Nm
export function largestStageTorque(allowDfimExtendedTorque = false): number {
  const torqueCatalog = allowDfimExtendedTorque
    ? DfimExtendedTorque
    : ExistingTorque;
  return torqueCatalog[torqueCatalog.length - 1];
}

// the largest required torque (Nm) a stage type is used for
export const StageTorqueLimit: Partial<Record<StageTypeAlias, number>> = {
  worm: 10000,
  bevel: 100000,
};

export type GearboxStageFit = {
  type: StageTypeAlias;
  ratio: number;
  // the torque the stage must carry, Nm
  requiredTorque: number;
  stage?: GearboxStageComponent;
};

// sizes the stages from the load side; stops at the first stage that does
// not fit, which has no `stage`
export function findGearboxStages(
  gearbox: Gearbox,
  mechanismRatedTorque: number,
  allowDfimExtendedTorque = false,
): GearboxStageFit[] {
  // Selecting DFIM opts into the extension without changing candidate results
  // for SCIM, PMSM, SyRM, or calls made without a machine type.
  const torqueCatalog = allowDfimExtendedTorque
    ? [...ExistingTorque, ...DfimExtendedTorque]
    : ExistingTorque;
  const stages = [
    [gearbox.stage1Type, gearbox.stage1Ratio],
    [gearbox.stage2Type, gearbox.stage2Ratio],
    [gearbox.stage3Type, gearbox.stage3Ratio],
  ] as const;

  const result: GearboxStageFit[] = [];
  let requiredTorque = mechanismRatedTorque;
  for (const [type, ratio] of stages.slice(0, gearbox.numberOfStages)) {
    const stage = findStage(type, ratio, requiredTorque, torqueCatalog);
    result.push({ type, ratio, requiredTorque, stage });
    if (stage == null) {
      break;
    }
    requiredTorque = stage.torque * 1000;
  }
  return result;
}

export function findGearbox(
  gearbox: Gearbox,
  mechanismRatedTorque: number,
  allowDfimExtendedTorque = false,
): GearboxComponent[] {
  const fits = findGearboxStages(
    gearbox,
    mechanismRatedTorque,
    allowDfimExtendedTorque,
  );

  // every stage must fit, otherwise there is no gearbox
  const stages = fits.flatMap((f) => (f.stage ? [f.stage] : []));
  if (stages.length < gearbox.numberOfStages) {
    return [];
  }

  const stage = stages.reduce((a, b) => combine(a, b));
  const designation: string[] = fits.map((f) => typeDesignation(f.type));
  designation.push(stage.gearRatio.toFixed());

  const efficiency25 = stage.efficiency100 * 0.975;
  const efficiency50 = stage.efficiency100 * 0.992;
  const efficiency75 = stage.efficiency100 * 0.9997;
  const volume = stage.height * stage.width * stage.length;
  const footprint = stage.width * stage.length;

  return [
    {
      ...gearbox,
      ...stage,
      designation: designation.join("-"),
      efficiency25,
      efficiency50,
      efficiency75,
      volume,
      footprint,
    },
  ];
}

function combine(
  a: GearboxStageComponent,
  b: GearboxStageComponent,
): GearboxStageComponent {
  return {
    inputTorque: a.inputTorque,
    torque: b.torque,
    gearRatio: a.gearRatio * b.gearRatio,
    efficiency100: (a.efficiency100 * b.efficiency100) / 100,
    price: a.price + b.price,
    width: a.width + b.width,
    length: a.length + b.length,
    weight: a.weight + b.weight,
    height: Math.max(a.height, b.height),
  };
}

function findStage(
  type: StageTypeAlias,
  gearRatio: number,
  inputTorque: number,
  torqueCatalog: readonly number[],
): GearboxStageComponent | undefined {
  return torqueCatalog
    .filter((torque) => {
      // a stage must be within both its ratio range and its limit for the
      // required torque (Nm): worm 10 kNm, bevel 100 kNm
      if (type == "worm") {
        return (
          inputTorque <= StageTorqueLimit.worm! &&
          gearRatio >= 10 &&
          gearRatio <= 40
        );
      }

      if (type == "helical" && gearRatio >= 3 && gearRatio <= 8) {
        return true;
      }

      if (type == "planetary" && gearRatio >= 4 && gearRatio <= 8) {
        return true;
      }

      if (type == "bevel") {
        return (
          inputTorque <= StageTorqueLimit.bevel! &&
          gearRatio >= 2 &&
          gearRatio <= 3
        );
      }

      return false;
    })
    .filter((torque) => inputTorque <= torque)
    .slice(0, 1)
    .map((torque) => {
      const efficiency100 = getEfficiency100(type, gearRatio) * 100;
      const weight = Math.pow(torque, 0.9) / (Math.pow(gearRatio, 0.26) * 10.6);
      const volume = weight / 1000 / 1.45;
      const length = Math.pow(volume, 1 / 3);
      const height = 1.2 * Math.pow(volume, 1 / 3);
      const width = (1 / 1.2) * Math.pow(volume, 1 / 3);
      const price = 37 * Math.pow(weight / 1000, 0.6) * 1000;

      const shaftDiamHS = 0.012 * Math.pow(weight, 1 / 3);
      const inertiaHSshaft =
        0.1 * Math.pow(shaftDiamHS, 4) * length * 1.2 * 8000;
      const inertiaHSdisk =
        0.1 * Math.pow(height / 2 / gearRatio, 4) * shaftDiamHS * 1.2 * 8000;
      const inertiaHSpart = inertiaHSshaft + inertiaHSdisk;

      const shaftDiamLS = shaftDiamHS * Math.pow(gearRatio, 1 / 3);
      const inertiaLSshaft =
        0.1 * Math.pow(shaftDiamLS, 4) * length * 1.2 * 8000;
      const inertiaLSdisk =
        0.1 * Math.pow(height / 2, 4) * shaftDiamLS * 1.2 * 8000;
      const inertiaLSpart = inertiaLSshaft + inertiaLSdisk;
      const inputTorque = torque / 1000;

      return {
        inputTorque,
        torque: ((inputTorque / gearRatio) * efficiency100) / 100,
        gearRatio,
        efficiency100,
        weight,
        length,
        height,
        width,
        price,
        inertiaHSpart,
        inertiaLSpart,
      };
    })[0];
}

export function getEfficiency100(type: StageTypeAlias, gearRatio: number) {
  switch (type) {
    // textbook: helical 98 %; it gives no value for planetary and bevel
    case "helical":
      return 0.98;
    case "planetary":
    case "bevel":
      return 0.99;
    case "worm":
      return 0.9 - 0.004 * gearRatio;
  }
}

function typeDesignation(type: StageTypeAlias) {
  switch (type) {
    case "planetary":
      return "P";
    case "helical":
      return "H";
    case "bevel":
      return "B";
    case "worm":
      return "W";
    default:
      return "XXX";
  }
}
