import { formatNumber, isOutOfRange } from "@/model/utils";
import { useContext, useState } from "react";
import ParamInput from "./ParamInput";
import ParamSelect from "./ParamSelect";
import { SystemContext } from "./System";

export type ChangeHandler = (v: string | number | null) => void;
export const ANY = "#any";

export default function Param({
  name,
  handleChange,
  setErrors,
  errors = [],
  onRestore,
}: {
  name: string;
  handleChange: ChangeHandler;
  setErrors: (errors: string[]) => void;
  errors?: string[];
  onRestore?: () => void;
}) {
  const context = useContext(SystemContext);
  const element = context.system.element;

  const paramModel = context.model.input[element].params[name];
  const value = context.system.input[element][name] ?? "";

  const [inputValue, setInputValue] = useState(value);

  const setValue: ChangeHandler = (v) => {
    if (v == ANY) {
      handleChange(null);
    } else if (paramModel.type == "number") {
      if (v == "") {
        setErrors(["Enter a number"]);
        return;
      }

      const num = Number(v);
      const range = paramModel.range;
      if (range != null && isOutOfRange(num, range)) {
        setErrors([
          `Enter a value from ${formatNumber(range.min, 6)} to ${formatNumber(range.max, 6)}`,
        ]);
        return;
      }

      handleChange(num);
    } else {
      handleChange(v);
    }
  };

  const input = paramModel.options ? (
    <ParamSelect
      id={name}
      value={inputValue}
      model={paramModel}
      invalid={errors.length > 0}
      onChange={(v) => {
        setErrors([]);
        setInputValue(v);
        setValue(v);
      }}
    />
  ) : (
    <ParamInput
      id={name}
      value={inputValue}
      model={paramModel}
      invalid={errors.length > 0}
      onChange={(v) => {
        setErrors([]);
        setInputValue(v);
      }}
      onCommit={setValue}
    />
  );

  return (
    <>
      <label
        className={
          "text-sm" +
          (typeof paramModel.value == "function" ? " text-gray-500" : "")
        }
        htmlFor={name}
      >
        {paramModel.label}:
      </label>
      {input}
      {errors.length > 0 ? (
        <div
          id={`${name}-error`}
          role="alert"
          className="flex items-center gap-2 text-sm text-red-700 col-span-2 lg:col-span-3"
          data-testid={`${name}.<error>`}
        >
          {errors.join(" ")}
          {onRestore ? (
            <button className="underline" onClick={onRestore}>
              Restore the last valid value
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
