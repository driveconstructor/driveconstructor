import { EMachineComponent } from "./emachine-component";

const numberOfPoints = 20;

function getSpeedPoints(emachine: EMachineComponent) {
  const result = [];
  for (let i = 0; i <= numberOfPoints; i++) {
    const speed = (emachine.maximumSpeed * i) / numberOfPoints;
    result.push(speed);
  }

  result.push(emachine.ratedSpeed, emachine.ratedSpeed / 2);

  return result.filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b);
}

// The torque (Nm) a machine gives at a speed (rpm) of its own shaft:
// continuously, and for a short overload. Above the rated speed the power is
// constant. A self-ventilated (IC411) machine gives less continuously below
// half the rated speed, down to 50 % at standstill.
export function emachineTorque(
  emachine: Pick<
    EMachineComponent,
    "cooling" | "ratedSpeed" | "ratedTorque" | "torqueOverload"
  >,
  speed: number,
): { torque: number; torqueOverload: number } {
  const { cooling, ratedSpeed, ratedTorque } = emachine;
  const available =
    speed > ratedSpeed ? (ratedTorque * ratedSpeed) / speed : ratedTorque;
  const poorlyCooled = cooling === "IC411" && speed < ratedSpeed / 2;

  return {
    torque: poorlyCooled ? ratedTorque * (0.5 + speed / ratedSpeed) : available,
    torqueOverload: available * emachine.torqueOverload,
  };
}

// the machine's curve on the slow side of a gearbox (ratio 1: no gearbox)
export function emachineGraphData(
  gearRatio: number,
  emachine: EMachineComponent,
) {
  return getSpeedPoints(emachine).map((speed) => {
    const { torque, torqueOverload } = emachineTorque(emachine, speed);
    return {
      speed: speed / gearRatio,
      torque: torque * gearRatio,
      torqueOverload: torqueOverload * gearRatio,
    };
  });
}
