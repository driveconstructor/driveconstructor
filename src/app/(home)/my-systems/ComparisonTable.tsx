import { System } from "@/model/system";
import { SystemParamsModelType } from "@/model/system-params";
import { formatNumber } from "@/model/utils";
import { comparisonColor } from "./comparison";

// The compared values under the diagram, for a hand-in: one column per
// system in the diagram's colours. Only the values: the student explains
// the differences.
export default function ComparisonTable({
  systems,
  model,
}: {
  systems: System[];
  model: Partial<SystemParamsModelType>;
}) {
  const value = (s: System, k: string) =>
    (s.params as Record<string, number | null> | null)?.[k] ?? null;

  return (
    <div className="overflow-x-auto text-sm">
      <table className="w-full border-collapse" data-testid="comparison-table">
        <thead>
          <tr className="border-b border-gray-300 text-left align-bottom">
            <th className="py-1 pr-2 font-normal text-gray-600">Parameter</th>
            {systems.map((s, i) => (
              <th key={s.id} className="px-2 py-1 font-medium">
                <span
                  className="mr-1 inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: comparisonColor(i) }}
                  aria-hidden
                />
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.entries(model).map(([k, m]) => (
            <tr key={k} className="border-b border-gray-100">
              <th
                scope="row"
                className="py-1 pr-2 text-left font-normal text-gray-600"
              >
                {m?.label}
              </th>
              {systems.map((s, i) => {
                const v = value(s, k);
                return (
                  <td
                    key={s.id}
                    className="px-2 py-1 tabular-nums"
                    data-testid={`comparison[${i}].${k}`}
                  >
                    {v == null ? "N/A" : formatNumber(v, m?.precision)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
