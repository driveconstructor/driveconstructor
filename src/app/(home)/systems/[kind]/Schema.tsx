import { SystemModel } from "@/model/system";
import Element from "./Element";
import ElementButton from "./ElementButton";
import { elementLabel } from "./element-label";

// the number of picture widths in a schema
export function schemaLength(model: SystemModel) {
  return Object.values(model.input).reduce(
    (sum, v) => sum + (v.iconScale ?? 1),
    0,
  );
}

export default function Schema({
  model,
  onSelect,
  labels = onSelect != null,
  length,
}: {
  model: SystemModel;
  onSelect?: (e: string) => void;
  // names under the pictures, which are then larger too
  labels?: boolean;
  // leaves room for a schema this long, so that shorter ones next to it are
  // drawn at the same scale
  length?: number;
}) {
  const size = labels ? 80 : 60;
  const room = length == null ? 0 : length - schemaLength(model);
  const elements = Object.entries(model.input).map(([k, v]) =>
    onSelect ? (
      <ElementButton key={k} name={k} onSelect={onSelect} />
    ) : (
      <Element
        key={k}
        label={labels ? elementLabel(model, k) : undefined}
        icon={v.icon}
        width={(v.iconScale ??= 1) * size}
        height={size}
      />
    ),
  );

  return (
    <div
      // where the schema is narrow (a phone, the printed report) the labels are
      // wider than the pictures, so every second one goes a line lower
      // (the limit is in px: rem is smaller in print)
      className={`flex flex-row ${
        labels ? "@container @max-[512px]:[&>:nth-child(even)>span]:pt-4" : ""
      }`}
      role="group"
    >
      {elements}
      {room > 0 ? <div style={{ flex: `0 1 ${room * size}px` }} /> : null}
    </div>
  );
}
