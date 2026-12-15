"use client";

import { withCandidates } from "@/model/sizing";
import { createSystem, getDraft, updateParam } from "@/model/store";
import { System } from "@/model/system";
import { PlusIcon } from "@heroicons/react/24/solid";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import Candidates from "./Candidates";
import DfimExportActions from "./DfimExportActions";
import Errors from "./Errors";
import Graph from "./Graph";
import Param from "./Param";
import Progress from "./Progress";
import { systemProgress } from "./progress";
import Schema from "./Schema";
import { SystemContext } from "./System";

export default function Input({
  setSystem,
  onInvalidChange,
}: {
  setSystem: (system: System) => void;
  onInvalidChange?: (invalid: boolean) => void;
}) {
  const [errors, setErrors] = useState([] as string[]);
  // the input field the errors belong to; null for other errors
  const [errorField, setErrorField] = useState(null as string | null);
  const [showMore, setShowMore] = useState(false);
  const [update, setUpdate] = useState({ exclude: "", count: 0 });
  const { system, model } = useContext(SystemContext);
  // the motor candidate under the mouse, for the system it was hovered in: a
  // pick or an input change makes a new system, which ends the highlight even
  // when no mouse-leave follows (a tap on a phone, a row that was replaced)
  const [hover, setHover] = useState(
    null as { system: System; designation: string | null } | null,
  );
  const hovered = hover?.system == system ? hover.designation : null;

  const resetErrors = () => {
    setUpdate({ exclude: "", count: update.count + 1 });
    setErrors([]);
    setErrorField(null);
  };

  const router = useRouter();
  const { next } = systemProgress(system);
  const invalid = errors.length > 0;
  useEffect(() => onInvalidChange?.(invalid), [invalid, onInvalidChange]);

  return (
    <div
      className="grid gap-2 lg:grid-cols-2"
      onKeyUp={(e) => {
        if (e.key == "Escape") {
          resetErrors();
        }
      }}
    >
      <div>
        <Progress />
        <Schema
          model={model}
          onSelect={(element) => {
            setErrors([]);
            setErrorField(null);
            setSystem({ ...system, element });
          }}
        />
        <div className="border p-2">
          {/* on a phone a label and its input share a line, the slider is below */}
          <div className="grid grid-cols-2 items-center gap-2 lg:grid-cols-3">
            {Object.entries(model.input)
              .filter(([k, _]) => k == system.element)
              .flatMap(([_, v]) => Object.entries(v.params))
              .filter(([_, v]) => showMore || !v.advanced)
              .filter(([_, v]) => !v.hidden)
              .filter(
                ([_, v]) =>
                  // hide calculated fields in case of errors
                  (showMore && errors.length == 0) ||
                  typeof v.value != "function",
              )
              .map(([k, _]) => (
                <Param
                  key={`${system.element}.${k}.${k == update.exclude ? "" : update.count}}`}
                  name={k}
                  handleChange={(v) => {
                    const updated = updateParam(model, system, k, v);
                    const errors = model.validate
                      ? model.validate(updated)
                      : [];
                    setErrors(errors);
                    setErrorField(errors.length > 0 ? k : null);
                    if (errors.length == 0) {
                      setSystem(updated);
                      setUpdate({ exclude: k, count: update.count + 1 });
                    }
                  }}
                  setErrors={(errors) => {
                    setErrors(errors);
                    setErrorField(errors.length > 0 ? k : null);
                  }}
                  errors={k == errorField ? errors : []}
                  onRestore={resetErrors}
                ></Param>
              ))}
          </div>
        </div>
        <DfimExportActions
          system={system}
          onError={(message) => {
            setErrors([message]);
            setErrorField(null);
          }}
        />
        <div className="flex flex-wrap gap-2 p-2">
          <button
            className="btn flex-none"
            aria-expanded={showMore}
            onClick={() => {
              // hiding a field with an error would leave the error unseen,
              // so the field goes back to its last valid value
              if (showMore && errors.length > 0) {
                resetErrors();
              }
              setShowMore(!showMore);
            }}
          >
            {showMore ? "Hide advanced parameters" : "Advanced parameters"}
          </button>
          <div className="grow" />
          <button
            disabled={next != null || invalid}
            title={
              invalid
                ? "Fix the input error to see the report"
                : next != null
                  ? `${next} to see the report`
                  : undefined
            }
            className="btn btn-primary flex-none"
            onClick={() =>
              router.push(`/systems/${model.kind}/report/?id=${system.id}`)
            }
          >
            Show report
          </button>
          {/* a new draft with the default inputs: a saved system stays as
              it is, an edited unsaved draft is replaced, so only that asks */}
          <button
            className="btn"
            onClick={() => {
              if (
                getDraft(model.kind) != null &&
                !confirm(
                  "Start a new system with the default inputs? Your unsaved draft of this topology will be replaced.",
                )
              ) {
                return;
              }
              const newSystem = createSystem(model);
              setErrors([]);
              setErrorField(null);
              setSystem(newSystem);
              setUpdate({ exclude: "", count: update.count + 1 });
              router.push(`/systems/${model.kind}/?id=${newSystem.id}`);
            }}
          >
            <PlusIcon width={16} height={16} aria-hidden />
            New system
          </button>
        </div>
        <div hidden={errors.length == 0 || errorField != null}>
          <Errors errors={errors} handleDismissClick={resetErrors}></Errors>
        </div>
      </div>
      <div
        className={errors.length != 0 ? "pointer-events-none opacity-40" : ""}
        aria-hidden={errors.length != 0}
      >
        {errors.length != 0 ? (
          <div className="text-center text-sm">
            Results for the last valid inputs
          </div>
        ) : null}
        <Graph highlight={hovered} />
      </div>
      <div
        className={
          "lg:col-span-2" +
          (errors.length != 0 ? " pointer-events-none opacity-40" : "")
        }
        aria-hidden={errors.length != 0}
      >
        <h2 className="section-title pt-4">Candidates</h2>
        <Candidates
          onHover={(kind, designation) => {
            if (kind == "emachine") {
              setHover({ system, designation });
            }
          }}
          onSelect={(name, candidate) => {
            const updated = {
              ...system,
              components: { ...system.components, [name]: candidate },
            };

            setSystem(withCandidates(updated));
          }}
        />
      </div>
    </div>
  );
}
