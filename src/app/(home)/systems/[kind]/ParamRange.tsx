import { ParamRangeProps } from "@/model/system";
import { formatNumber } from "@/model/utils";
import { useState } from "react";
import { ChangeHandler } from "./Param";

export default function Range({
  id,
  value,
  onChange,
  onCommit,
  range,
  label,
}: {
  id: string;
  // the field's own name is its label; the slider gets a name of its own
  label?: string;
  value: any;
  onChange: ChangeHandler;
  onCommit: ChangeHandler;
  range: ParamRangeProps<number>;
}) {
  const [sliding, setSliding] = useState(false);

  return (
    <div className="col-span-2 flex lg:col-span-1">
      <div className="mx-2 text-xs">{formatNumber(range.min, 6)}</div>
      <input
        id={`${id}-slider`}
        aria-label={label}
        className="min-w-0"
        min={range.min}
        max={range.max}
        step={range.step}
        type="range"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          if (!sliding) {
            onCommit(e.target.value);
          }
        }}
        onMouseDown={() => setSliding(true)}
        onMouseUp={() => {
          setSliding(false);
          onCommit(value);
        }}
        onTouchStart={() => setSliding(true)}
        onTouchEnd={() => {
          setSliding(false);
          onCommit(value);
        }}
      />
      <div className="mx-2 text-xs">{formatNumber(range.max, 6)}</div>
    </div>
  );
}
