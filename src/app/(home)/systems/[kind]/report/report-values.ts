import { SystemParam } from "@/model/system";
import { formatNumber, numberLocale } from "@/model/utils";

// An input value as the report shows it: the option's own label where the
// input offers one ("self-ventilation" for IC411), "any" where the student
// left the choice to the tool, numbers in the reader's format.
export function renderInputValue(model: SystemParam, value: unknown): string {
  const index = model.options?.indexOf(value as never) ?? -1;
  const label = index >= 0 ? model.optionLabels?.[index] : undefined;
  if (typeof label == "string") {
    return label;
  }
  if (value == null) {
    return "any";
  }
  return typeof value == "number"
    ? formatNumber(value, model.precision ?? 2)
    : String(value);
}

// when the system last changed, as the date of the design
export function formatDate(time: number): string {
  return new Date(time).toLocaleDateString(numberLocale(), {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
