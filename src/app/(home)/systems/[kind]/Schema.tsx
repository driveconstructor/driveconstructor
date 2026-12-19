import { SystemModel } from "@/model/system";
import Element from "./Element";
import ElementButton from "./ElementButton";

export default function Schema({
  model,
  onSelect,
}: {
  model: SystemModel;
  onSelect?: (e: string) => void;
}) {
  const elements = Object.entries(model.input).map(([k, v]) =>
    onSelect ? (
      <ElementButton key={k} name={k} onSelect={onSelect} />
    ) : (
      <Element
        key={k}
        icon={v.icon}
        width={(v.iconScale ??= 1) * 60}
        height={60}
      />
    ),
  );

  return (
    <div
      // on a phone the labels are wider than the pictures, so every second one
      // goes a line lower
      className="flex flex-row max-sm:[&>:nth-child(even)>span]:pt-4"
      role="group"
    >
      {elements}
    </div>
  );
}
