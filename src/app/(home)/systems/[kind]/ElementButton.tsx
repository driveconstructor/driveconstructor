"use client";

import { useContext } from "react";
import Element from "./Element";
import { elementLabel } from "./element-label";
import { SystemContext } from "./System";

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
  const label = elementLabel(context.model, name);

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
