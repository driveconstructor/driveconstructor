export type Range = {
  min: number;
  max: number;
};

export function splitRange(value: string): Range {
  const a = value.split("-");
  if (a.length != 2) {
    throw new Error("invalid format");
  }

  const result = { min: Number(a[0]), max: Number(a[1]) };

  if (isNaN(result.max) || isNaN(result.min) || result.max < result.min) {
    throw new Error("invalid number value");
  }

  return result;
}

// A number shown to the user, in the browser's language: 37,893.5 in English,
// 37 893,5 in Russian, 37.893,5 in German. Up to `precision` decimals, without
// trailing zeros, as round() gives them. Input fields keep the plain number.
// The language numbers are shown in: undefined is the browser's. Tests,
// scripts and servers have no reader's browser, so they pin one.
let locale: string | undefined;

export function setNumberLocale(value: string | undefined) {
  locale = value;
}

export function numberLocale() {
  return locale;
}

export function formatNumber(
  value: number,
  precision = 0,
  language = locale,
): string {
  return value.toLocaleString(language, { maximumFractionDigits: precision });
}

export function round(value: number, precision?: number): number {
  return parseFloat(value.toFixed(precision));
}

export function valueDifference(a: number, b: number): number {
  return (Math.abs(b - a) * 2) / (b + a);
}

export function haveSameContent(a: string[], b: string[]) {
  return a.length == b.length && a.every((v) => b.includes(v));
}
