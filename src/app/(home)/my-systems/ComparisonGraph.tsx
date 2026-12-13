import { System } from "@/model/system";
import { SystemParamsModelType } from "@/model/system-params";
import { Chart, ChartOptions, RadialLinearScale } from "chart.js";
import { Radar } from "react-chartjs-2";
import {
  comparisonColor,
  comparisonPoint,
  comparisonValue,
  lowerIsBetter,
} from "./comparison";

Chart.register(RadialLinearScale);

function normalizeParamValues(
  model: Partial<SystemParamsModelType>,
  systems: System[],
  params: Record<string, number>,
) {
  return Object.entries(model).map(([k, m]) => {
    const values: number[] = systems.map((s) => (s.params as any)[k]);
    return comparisonPoint(k, m ?? {}, values, params[k]);
  });
}

// axis name in words, with the direction for lower-is-better parameters
function axisLabel(key: string, label: React.ReactNode) {
  const text = typeof label == "string" ? label : key;
  return lowerIsBetter.includes(key) ? `${text} (lower is better)` : text;
}

export default function ComparisonGraph({
  systems,
  model,
}: {
  systems: System[];
  model: Partial<SystemParamsModelType>;
}) {
  const datasets = systems.map((s, index) => ({
    label: s.name,
    data: normalizeParamValues(
      model,
      systems,
      s.params as Record<string, number>,
    ),
    backgroundColor: comparisonColor(index, 0.08),
    borderColor: comparisonColor(index),
  }));
  const data = {
    labels: Object.entries(model).map(([k, m]) => axisLabel(k, m?.label)),
    datasets,
  };

  const options: ChartOptions<"radar"> = {
    animation: false,
    scales: {
      r: {
        min: 0,
        max: 1,
        ticks: { display: false },
        pointLabels: { font: { size: 13 } },
      },
    },
    elements: {
      line: {
        borderWidth: 3,
      },
    },
    plugins: {
      tooltip: {
        enabled: true,
        mode: "point",
        callbacks: {
          label: function (tooltipItem) {
            const system = systems[tooltipItem.datasetIndex];
            // consider using precision from the model
            return comparisonValue(
              model,
              system.params as Record<string, number | null>,
              tooltipItem.dataIndex,
            );
          },
        },
      },
    },
  };
  return (
    <div>
      <Radar data={data} options={options}></Radar>
    </div>
  );
}
