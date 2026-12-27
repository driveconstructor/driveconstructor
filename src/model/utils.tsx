export type Range = {
  min: number;
  max: number;
};

// a parameter without a range accepts any number
export function isOutOfRange(value: number, range?: Range | null): boolean {
  return range != null && (value < range.min || value > range.max);
}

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
// The language numbers are shown in: in a browser, the reader's own unless one
// is set. Outside a browser (scripts, servers such as the tutor) there is no
// reader, so it is English and does not depend on the host's settings.
let locale: string | undefined;

export function setNumberLocale(value: string | undefined) {
  locale = value;
}

export function numberLocale(): string | undefined {
  return locale ?? (typeof window == "undefined" ? "en-US" : undefined);
}

export function formatNumber(
  value: number,
  precision = 0,
  language = numberLocale(),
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
