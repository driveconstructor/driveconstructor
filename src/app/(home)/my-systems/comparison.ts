import { formatNumber } from "@/model/utils";
// The value behind a point of the comparison diagram. The points follow the
// keys of the displayed model, which may leave out parameters, so the value is
// looked up by key rather than by position in the system's params.
export function comparisonValue(
  model: Record<string, unknown>,
  params: Record<string, number | null> | null,
  index: number,
): string {
  const key = Object.keys(model)[index];
  const value = params?.[key];
  return typeof value == "number" ? formatNumber(value, 2) : "N/A";
}

// parameters where a smaller value is the better one
export const lowerIsBetter = [
  "price",
  "volume",
  "footprint",
  "weight",
  "thdU",
  "thdI",
];

// Position of a value on its axis, from 0 (centre) to 1 (outer edge), so that
// a bigger polygon is always the better system. Higher-is-better parameters
// use their fixed range (efficiency 75-100 %). Lower-is-better parameters are
// shown as best / value: the best of the compared systems is on the edge, one
// twice as large is half-way.
export function comparisonPoint(
  key: string,
  range: { min?: number; max?: number },
  values: number[],
  value: number,
): number {
  if (lowerIsBetter.includes(key)) {
    const best = Math.min(...values);
    return value <= 0 ? 1 : best / value;
  }
  const max = range.max ?? Math.max(...values);
  const min = range.min ?? 0;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

// a distinct colour for each compared system, without a limit on their number
export function comparisonColor(index: number, alpha = 1) {
  return `hsla(${Math.round((index * 137.5 + 210) % 360)}, 70%, 45%, ${alpha})`;
}

// The positions of the best value in a row of the comparison table: the
// lowest for lower-is-better parameters, otherwise the highest. Ties are all
// best; a row with fewer than two values, or with all of them equal, has no
// best, as a star on every value says nothing.
export function bestIndexes(key: string, values: (number | null)[]): number[] {
  const present = values.filter((v): v is number => v != null);
  if (present.length < 2) {
    return [];
  }
  const best = lowerIsBetter.includes(key)
    ? Math.min(...present)
    : Math.max(...present);
  const result = values.flatMap((v, i) => (v == best ? [i] : []));
  return result.length == present.length ? [] : result;
}

// parameters given in %, whose differences are in percentage points
function inPercent(key: string) {
  return key.startsWith("efficiency") || key.startsWith("thd");
}

// A value against the reference system's: percentage points for values in %
// (efficiency 94.3 against 92.1 is "+2.2 pt"), otherwise the relative
// difference ("+8.8 %"). Null when either value is missing.
export function comparisonDifference(
  key: string,
  value: number | null,
  reference: number | null,
): string | null {
  if (value == null || reference == null) {
    return null;
  }
  const points = inPercent(key);
  if (!points && reference == 0) {
    return null;
  }
  const difference = points
    ? value - reference
    : ((value - reference) / reference) * 100;
  const rounded = Math.round(difference * 10) / 10;
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "±";
  return `${sign}${formatNumber(Math.abs(rounded), 1)} ${points ? "pt" : "%"}`;
}
