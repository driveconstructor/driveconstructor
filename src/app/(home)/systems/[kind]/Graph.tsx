import { useContext } from "react";
import { SystemContext } from "./System";

import { emachineGraphData } from "@/model/emachine-graph";
import { findColorEntry } from "@/model/emachine-utils";
import {
  chartInKNm,
  chartPoint,
  GraphPoint,
  systemGraphData,
} from "@/model/graph-data";
import { round } from "@/model/utils";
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

export default function Graph() {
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

  datasets.push({
    label: graphData.label,
    data: graphData.points.map(toPoint),
  });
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
    emachines.forEach((em) => {
      const emGraphData = emachineGraphData(gearRatio, em);
      const label = `${gearRatio == 1 ? "" : "Gearbox+"}${em.designation}`;
      const color = context.system.candidates.emachine
        ? findColorEntry(context.system.candidates.emachine, em)[1]
        : undefined;
      datasets.push({
        label,
        data: emGraphData.map(toPoint),
        backgroundColor: color,
        borderColor: color,
      });
      if (graphData.overload) {
        datasets.push({
          label: label + "-overload",
          data: emGraphData.map(toPointOverload),
          borderDash,
          backgroundColor: color,
          borderColor: color,
        });
      }
    });
  }

  return (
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
              title: (items) => `${round(items[0].parsed.x ?? 0, 0)} rpm`,
              label: (item) => {
                const y = item.parsed.y ?? 0;
                const digits = kN || Math.abs(y) < 100 ? 1 : 0;
                return `${item.dataset.label}: ${round(y, digits)} ${kN ? "kNm" : "Nm"}`;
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
  );
}
