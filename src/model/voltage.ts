export type VoltageYType = "LV" | "MV";

export type VoltageY<V = VoltageYType> = {
  value: number;
  min: number;
  max: number;
  type: V;
};

const LowVoltage = [400, 660];
const MediumVoltage = [3300, 6600, 10000];

export const Voltage = [...LowVoltage, ...MediumVoltage];

// the highest supply voltage for a motor of this voltage. The 400 V motor
// covers the textbook range of 380-440 V.
function maxSupplyVoltage(value: number): number {
  return value == 400 ? 440 : value * 1.05;
}

export function isIn(array: number[], value: number) {
  return value <= array[array.length - 1] && value >= array[0];
}

export function findVoltageY(voltage: number): VoltageY | null {
  const value = Voltage.find((v) => maxSupplyVoltage(v) >= voltage);
  if (value == null) {
    return null;
  }

  return {
    min: Math.round(value * 0.9),
    value,
    max: Math.round(value * 1.1),
    type: isIn(LowVoltage, value) ? "LV" : "MV",
  };
}

// The voltage the motor works at. At altitude a motor of a higher voltage is
// chosen for its insulation, but the supply stays the same: below the motor's
// range the motor works at the real supply voltage and draws more current.
export function getWorkingVoltage(
  ratedVoltageY: VoltageY,
  supplyVoltage: number,
): number {
  return supplyVoltage < ratedVoltageY.min
    ? supplyVoltage
    : ratedVoltageY.value;
}
