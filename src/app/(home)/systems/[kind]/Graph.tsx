import { formatNumber } from "@/model/utils";
import { useContext } from "react";
import { SystemContext } from "./System";

import { emachineGraphData } from "@/model/emachine-graph";
import { findColorEntry } from "@/model/emachine-utils";
import {
  chartInKNm,
  chartNumber,
  chartPoint,
  GraphPoint,
  systemGraphData,
} from "@/model/graph-data";
import {
  CategoryScale,
  Chart,
  ChartDataset,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

const borderDash = [8, 10];
const loadColor = "rgba(0, 0, 0, 0.1)";
const dimmedColor = "#e5e7eb";

type LegendEntry = { label: string; color: string; dashed?: boolean };

// highlight: designation of the electric machine to bring forward, e.g. the
// candidate under the mouse; the others are drawn in light grey
export default function Graph({ highlight }: { highlight?: string | null }) {
  const context = useContext(SystemContext);

  const graphData = systemGraphData(context.system);
  const kN = chartInKNm(graphData);
  const toPoint = (row: GraphPoint) => chartPoint(row.speed, row.torque, kN);
  const toPointOverload = (row: GraphPoint) => {
    if (typeof row.torqueOverload == "undefined") {
      throw new Error();
    }

    return chartPoint(row.speed, row.torqueOverload, kN);
  };

  const datasets: ChartDataset<"line">[] = [];
  const legend: LegendEntry[] = [];

  datasets.push({
    label: graphData.label,
    data: graphData.points.map(toPoint),
    backgroundColor: loadColor,
    borderColor: loadColor,
  });
  legend.push({ label: `Load (${graphData.label})`, color: loadColor });
  if (graphData.overload) {
    datasets.push({
      label: graphData.label + "-overload",
      borderDash,
      data: graphData.points.map(toPointOverload),
    });
  }

  const emachines = context.system.components.emachine
    ? [context.system.components.emachine]
    : context.system.candidates.emachine;

  if (emachines) {
    const gearRatio = context.system.components.gearbox?.gearRatio || 1;
    const dim =
      highlight != null && emachines.some((em) => em.designation == highlight);
    emachines.forEach((em) => {
      const emGraphData = emachineGraphData(gearRatio, em);
      const label = `${gearRatio == 1 ? "" : "Gearbox+"}${em.designation}`;
      const own = context.system.candidates.emachine
        ? findColorEntry(context.system.candidates.emachine, em)[1]
        : undefined;
      const highlighted = dim && em.designation == highlight;
      const color = dim && !highlighted ? dimmedColor : own;
      datasets.push({
        label,
        data: emGraphData.map(toPoint),
        backgroundColor: color,
        borderColor: color,
        borderWidth: highlighted ? 4 : 3,
        order: highlighted ? -1 : 0,
      });
      legend.push({
        label: `${graphData.label == "wind" ? "Generator" : "Motor"} ${em.designation}${
          em.ratedPower != null ? `, ${formatNumber(em.ratedPower, 1)} kW` : ""
        }`,
        color: own ?? "#3b82f6",
      });
      if (graphData.overload) {
        datasets.push({
          label: label + "-overload",
          data: emGraphData.map(toPointOverload),
          borderDash,
          backgroundColor: color,
          borderColor: color,
          order: highlighted ? -1 : 0,
        });
      }
    });
  }
  if (graphData.overload) {
    legend.push({ label: "Overload", color: "#6b7280", dashed: true });
  }

  return (
    <div data-highlight={highlight ?? undefined}>
      <Line
        data={{
          datasets,
        }}
        options={{
          animation: {
            duration: 0,
          },
          plugins: {
            legend: {
              display: false,
              position: "bottom",
            },
            tooltip: {
              callbacks: {
                // the points are exact, so round what is shown
                title: (items) => `${chartNumber(items[0].parsed.x ?? 0)} rpm`,
                label: (item) => {
                  const y = item.parsed.y ?? 0;
                  return `${item.dataset.label}: ${chartNumber(y, kN || undefined)} ${kN ? "kNm" : "Nm"}`;
                },
              },
            },
          },
          scales: {
            x: {
              type: "linear",
              title: {
                text: "Speed (rpm)",
                display: true,
              },
            },
            y: {
              title: {
                text: "Torque " + (kN ? "(kNm)" : "(Nm)"),
                display: true,
              },
            },
          },
        }}
      />
      <ul
        className="flex flex-wrap gap-x-4 gap-y-1 px-2 text-xs text-gray-600"
        data-testid="graph-legend"
      >
        {legend.map((e) => (
          <li key={e.label} className="flex items-center gap-1">
            <span
              className="inline-block w-6 border-t-3"
              style={{
                borderColor: e.color,
                borderTopStyle: e.dashed ? "dashed" : "solid",
              }}
            />
            {e.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
