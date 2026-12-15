import { System } from "@/model/system";
import { SystemParamsModelType } from "@/model/system-params";
import { formatNumber } from "@/model/utils";
import {
  comparisonColor,
  comparisonDifference,
  lowerIsBetter,
} from "./comparison";

// The compared values beside the diagram, for a hand-in: one column per
// system in the diagram's colours, and under each value its difference
// against the reference system, light green where it is better and light
// red where it is worse.
const toneClass = {
  better: "bg-green-50 text-green-800",
  worse: "bg-red-50 text-red-800",
  same: "text-gray-500",
};

const toneText = {
  better: "better",
  worse: "worse",
  same: "the same",
};

export default function ComparisonTable({
  systems,
  model,
  reference,
  setReference,
}: {
  systems: System[];
  model: Partial<SystemParamsModelType>;
  reference: string;
  setReference: (id: string) => void;
}) {
  const referenceSystem = systems.find((s) => s.id == reference) ?? systems[0];
  const value = (s: System, k: string) =>
    (s.params as Record<string, number | null> | null)?.[k] ?? null;

  return (
    <div className="text-sm">
      <label className="flex flex-wrap items-center gap-1 pb-2 print:hidden">
        Differences against
        <select
          className="border bg-white"
          value={referenceSystem.id}
          onChange={(e) => setReference(e.target.value)}
          data-testid="comparison-reference"
        >
          {systems.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <div className="overflow-x-auto">
        <table
          className="w-full border-collapse"
          data-testid="comparison-table"
        >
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
                  {s.id == referenceSystem.id ? (
                    <div className="text-xs font-normal text-gray-500">
                      reference
                    </div>
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(model).map(([k, m]) => {
              const values = systems.map((s) => value(s, k));
              return (
                <tr key={k} className="border-b border-gray-100 align-top">
                  <th
                    scope="row"
                    className="py-1 pr-2 text-left font-normal text-gray-600"
                  >
                    {m?.label}
                    {lowerIsBetter.includes(k) ? (
                      <div className="text-xs text-gray-500">
                        lower is better
                      </div>
                    ) : null}
                  </th>
                  {systems.map((s, i) => {
                    const v = values[i];
                    const difference =
                      s.id == referenceSystem.id
                        ? null
                        : comparisonDifference(k, v, value(referenceSystem, k));
                    return (
                      <td
                        key={s.id}
                        className="px-2 py-1 tabular-nums"
                        data-testid={`comparison[${i}].${k}`}
                      >
                        {v == null ? "N/A" : formatNumber(v, m?.precision)}
                        {difference ? (
                          <div
                            className={`w-fit rounded px-1 text-xs [print-color-adjust:exact] ${toneClass[difference.tone]}`}
                            title={toneText[difference.tone]}
                            data-tone={difference.tone}
                          >
                            {difference.text}
                            <span className="sr-only">
                              , {toneText[difference.tone]}
                            </span>
                          </div>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="pt-1 text-xs text-gray-500">
        Differences against the reference: green is better, red is worse. In %
        of the reference value; for values in %, in percentage points (pt).
      </div>
    </div>
  );
}
