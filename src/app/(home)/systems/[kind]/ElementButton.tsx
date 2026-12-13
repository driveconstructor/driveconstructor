"use client";

import { useContext } from "react";
import Element from "./Element";
import { SystemContext } from "./System";

// short names under the schema icons, in the terms students already use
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

export default function ElementButton({
  name,
  onSelect,
}: {
  name: string;
  onSelect: (s: string) => void;
}) {
  const context = useContext(SystemContext);

  const model = context.model.input[name];
  const dummy = Object.keys(model.params).length == 0;
  const label =
    name == "emachine" && "wind" in context.model.input
      ? "Generator"
      : labels[name];

  return (
    <Element
      name={name}
      label={label}
      icon={model.icon}
      width={(model.iconScale ??= 1) * 80}
      height={80}
      active={dummy ? undefined : name == context.system.element}
      onClick={dummy ? undefined : () => onSelect(name)}
    />
  );
}
