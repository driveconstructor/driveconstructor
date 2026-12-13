import { SystemParam } from "@/model/system";
import { ANY, ChangeHandler } from "./Param";

export default function ParamSelect({
  id,
  value,
  model,
  invalid,
  onChange,
}: {
  id: string;
  value: string | number;
  model: SystemParam;
  invalid?: boolean;
  onChange: ChangeHandler;
}) {
  return (
    <>
      <select
        id={id}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={
          "border text-left " +
          (invalid ? "border-red-500 bg-red-50" : "bg-transparent")
        }
        value={value}
        disabled={model.disabled}
        onChange={(e) => {
          onChange(e.target.value);
        }}
      >
        {model.options?.map((v, i) => (
          <option key={i} value={v ?? ANY}>
            {(model.optionLabels ? model.optionLabels[i] : v) ?? "<any>"}
          </option>
        ))}
      </select>
      <div className="hidden lg:block"></div>
    </>
  );
}
