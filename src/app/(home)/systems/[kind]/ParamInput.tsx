import { SystemParam } from "@/model/system";
import { round } from "@/model/utils";
import { ChangeHandler } from "./Param";
import ParamRange from "./ParamRange";

export default function ParamInput({
  id,
  value,
  model,
  invalid,
  onChange,
  onCommit,
}: {
  id: string;
  value: any;
  model: SystemParam;
  invalid?: boolean;
  onChange: ChangeHandler;
  onCommit: ChangeHandler;
}) {
  const disabled = model.disabled || typeof model.value == "function";
  return (
    <>
      <input
        id={id}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={
          "border text-left" +
          (disabled ? " text-gray-500" : "") +
          (invalid ? " border-red-500 bg-red-50" : "")
        }
        type={disabled ? "text" : model.type}
        min={model.range?.min}
        max={model.range?.max}
        value={typeof value == "number" ? round(value, model.precision) : value}
        onChange={(e) => {
          onChange(e.target.value);
          onCommit(e.target.value);
        }}
        disabled={disabled}
      ></input>
      {model.type == "number" && model.range != null ? (
        <ParamRange
          id={id}
          value={value}
          onChange={onChange}
          onCommit={onCommit}
          range={model.range}
          label={
            typeof model.label == "string" ? `${model.label} slider` : undefined
          }
        />
      ) : (
        <div className="hidden lg:block"></div>
      )}
    </>
  );
}
