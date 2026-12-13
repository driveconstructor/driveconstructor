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
  return typeof value == "number" ? value.toFixed(2) : "N/A";
}
