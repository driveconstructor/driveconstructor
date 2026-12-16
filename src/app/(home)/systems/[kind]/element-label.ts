import { SystemModel } from "@/model/system";

// short names of the schema elements, in the terms students already use
const labels: Record<string, string> = {
  pump: "Pump",
  winch: "Winch",
  wind: "Turbine",
  conveyor: "Conveyor",
  gearbox: "Gearbox",
  emachine: "Motor",
  cable: "Cable",
  fconverter: "Converter",
  trafo: "Trafo",
  switch: "Switch",
  grid: "Grid",
};

export function elementLabel(model: SystemModel, name: string): string {
  return name == "emachine" && "wind" in model.input
    ? "Generator"
    : (labels[name] ?? name);
}
