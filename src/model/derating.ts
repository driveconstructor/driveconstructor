// The textbook's derating tables, interpolated between their rows. Below the
// first row a component keeps the first row's value; above the last row it
// goes on with the last row's slope.
type Table = [number, number][];

function interpolate(rows: Table, x: number): number {
  if (x <= rows[0][0]) return rows[0][1];
  const i = rows.findIndex(([t]) => t >= x);
  const [[x0, k0], [x1, k1]] =
    i == -1 ? rows.slice(-2) : [rows[i - 1], rows[i]];
  return k0 + ((k1 - k0) * (x - x0)) / (x1 - x0);
}

// Ambient and coolant temperatures, Table 1: air-cooled components, power
// derating by ambient temperature (°C)
const MACHINE_AMBIENT: Table = [
  [30, 1.08],
  [35, 1.04],
  [40, 1.0],
  [45, 0.96],
  [50, 0.92],
];
const CONVERTER_AMBIENT: Table = [
  [30, 1.02],
  [35, 1.0],
  [40, 0.98],
  [45, 0.92],
  [50, 0.84],
];

// Ambient and coolant temperatures, Table 2: water-cooled components, power
// derating by coolant temperature (°C)
const MACHINE_COOLANT: Table = [
  [20, 1.1],
  [30, 1.08],
  [35, 1.04],
  [40, 1.0],
  [45, 0.96],
  [50, 0.92],
];
const CONVERTER_COOLANT: Table = [
  [20, 1.05],
  [30, 1.04],
  [35, 1.0],
  [40, 0.92],
  [45, 0.84],
  [50, 0.76],
];
const TRANSFORMER_COOLANT: Table = [
  [20, 1.05],
  [30, 1.04],
  [35, 1.0],
  [40, 1.0],
  [45, 0.96],
  [50, 0.92],
];

// Altitude and derating, Table 1: power derating by altitude (m)
const MACHINE_ALTITUDE: Table = [
  [1000, 1.0],
  [2000, 0.92],
  [3000, 0.84],
  [4000, 0.76],
];
const CONVERTER_ALTITUDE: Table = [
  [1000, 1.0],
  [2000, 0.9],
  [3000, 0.85],
  [4000, 0.81],
];
const CABLE_ALTITUDE: Table = [
  [1000, 1.0],
  [2000, 0.99],
  [3000, 0.96],
  [4000, 0.9],
];

// Altitude and derating, Table 2: voltage derating by altitude (m)
const MACHINE_ALTITUDE_VOLTAGE: Table = [
  [1000, 1.0],
  [2000, 0.9],
  [3000, 0.8],
  [4000, 0.72],
];
const CONVERTER_ALTITUDE_VOLTAGE: Table = [
  [1000, 1.0],
  [2000, 1.0],
  [3000, 0.88],
  [4000, 0.76],
];

// an air-cooled electric machine or transformer, or the air-cooled part of a
// water-cooled one
export function machineAmbientFactor(temperature: number): number {
  return interpolate(MACHINE_AMBIENT, temperature);
}

// an air-cooled frequency converter, or the air-cooled part of a
// water-cooled one
export function converterAmbientFactor(temperature: number): number {
  return interpolate(CONVERTER_AMBIENT, temperature);
}

export function machineCoolantFactor(temperature: number): number {
  return interpolate(MACHINE_COOLANT, temperature);
}

export function converterCoolantFactor(temperature: number): number {
  return interpolate(CONVERTER_COOLANT, temperature);
}

export function transformerCoolantFactor(temperature: number): number {
  return interpolate(TRANSFORMER_COOLANT, temperature);
}

// power of an electric machine or a transformer
export function machineAltitudeFactor(altitude: number): number {
  return interpolate(MACHINE_ALTITUDE, altitude);
}

export function converterAltitudeFactor(altitude: number): number {
  return interpolate(CONVERTER_ALTITUDE, altitude);
}

export function cableAltitudeFactor(altitude: number): number {
  return interpolate(CABLE_ALTITUDE, altitude);
}

// voltage of an electric machine or a transformer
export function machineAltitudeVoltageFactor(altitude: number): number {
  return interpolate(MACHINE_ALTITUDE_VOLTAGE, altitude);
}

export function converterAltitudeVoltageFactor(altitude: number): number {
  return interpolate(CONVERTER_ALTITUDE_VOLTAGE, altitude);
}
