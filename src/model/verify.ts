import { ComponentsType } from "./component";
import { SystemParamsType } from "./system-params";
import { numberLocale } from "./utils";

const names: Record<keyof ComponentsType, string> = {
  gearbox: "Gearbox",
  emachine: "Motor",
  cable: "Cable",
  fconverter: "Converter",
  trafo: "Transformer",
};

const loads = [100, 75, 50, 25] as const;

// Checks a sized system before its results are shown. A result that breaks a
// check is not physical, so the system shows why instead of the numbers.
// Problems of a component come first; the system totals are checked only when
// the components pass, as their problems would repeat there.
export function verifySystem(
  components: ComponentsType,
  params: SystemParamsType,
): string[] {
  const problems = Object.entries(components).flatMap(([key, component]) =>
    verifyComponent(key as keyof ComponentsType, component as Checked),
  );
  if (problems.length > 0) {
    return problems;
  }

  for (const load of loads) {
    const value = params[`efficiency${load}`];
    if (!isEfficiency(value)) {
      problems.push(
        `The system efficiency at ${load} % load is ${number(value)} %, not between 0 and 100 %.`,
      );
    }
  }
  for (const key of ["price", "weight", "volume", "footprint"] as const) {
    if (!(params[key] > 0)) {
      problems.push(
        `The system ${key} is ${number(params[key])}, not above 0.`,
      );
    }
  }
  return problems;
}

type Checked = {
  price: number;
  weight?: number;
  length?: number;
  losses?: number;
  efficiency100: number;
  efficiency75?: number;
  efficiency50?: number;
  efficiency25?: number;
};

function verifyComponent(key: keyof ComponentsType, c: Checked): string[] {
  const name = names[key];
  const problems: string[] = [];

  if (key == "cable" && !(c.efficiency100 > 0)) {
    problems.push(
      `The cable would lose ${number(c.losses)} kW, more than the power it carries (efficiency ${number(c.efficiency100)} %): it is too long for this motor current and voltage.`,
    );
  } else {
    for (const load of loads) {
      const value = c[`efficiency${load}`];
      if (value != null && !isEfficiency(value)) {
        problems.push(
          `The ${name.toLowerCase()} efficiency at ${load} % load is ${number(value)} %, not between 0 and 100 %.`,
        );
      }
    }
  }

  // a cable of 0 m is a converter mounted on the motor: it costs nothing
  const noCable = key == "cable" && c.length === 0;
  if (!noCable && !(c.price > 0)) {
    problems.push(
      `The ${name.toLowerCase()} price is ${number(c.price)}, not above 0.`,
    );
  }
  if (c.weight != null && !(c.weight > 0)) {
    problems.push(
      `The ${name.toLowerCase()} weight is ${number(c.weight)}, not above 0.`,
    );
  }
  return problems;
}

function isEfficiency(value: number) {
  return value > 0 && value <= 100;
}

function number(value: number | undefined) {
  return value == null || !Number.isFinite(value)
    ? String(value)
    : value.toLocaleString(numberLocale(), { maximumSignificantDigits: 4 });
}
