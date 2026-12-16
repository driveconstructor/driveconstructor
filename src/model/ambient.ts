// The textbook's power derating of air-cooled components by ambient
// temperature (Ambient and coolant temperatures, Table 1), interpolated
// between its rows. Below 30 °C a component stays at its 30 °C value; above
// 50 °C it goes on with the last row's slope.
type Table = [number, number][];

// electric machine and transformer: -0.8 % per °C (108 % at 30 °C)
const MACHINE_AMBIENT: Table = [
  [30, 1.08],
  [35, 1.04],
  [40, 1.0],
  [45, 0.96],
  [50, 0.92],
];

// frequency converter: above 50 °C -1.6 % per °C
const CONVERTER_AMBIENT: Table = [
  [30, 1.02],
  [35, 1.0],
  [40, 0.98],
  [45, 0.92],
  [50, 0.84],
];

function interpolate(rows: Table, temperature: number): number {
  if (temperature <= rows[0][0]) return rows[0][1];
  const i = rows.findIndex(([t]) => t >= temperature);
  const [[t0, k0], [t1, k1]] =
    i == -1 ? rows.slice(-2) : [rows[i - 1], rows[i]];
  return k0 + ((k1 - k0) * (temperature - t0)) / (t1 - t0);
}

// an air-cooled electric machine or transformer
export function machineAmbientFactor(temperature: number): number {
  return interpolate(MACHINE_AMBIENT, temperature);
}

// an air-cooled frequency converter
export function converterAmbientFactor(temperature: number): number {
  return interpolate(CONVERTER_AMBIENT, temperature);
}
