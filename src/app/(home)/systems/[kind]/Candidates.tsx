import {
  ComponentParam,
  customizeModel,
  getComponentModel,
  renderComponentParam,
} from "@/model/component";
import { findColorEntry } from "@/model/emachine-utils";
import { explainNoCandidates } from "@/model/no-candidates";
import { System } from "@/model/system";
import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/solid";
import { useContext, useEffect, useMemo, useState } from "react";
import { SystemContext } from "./System";

export default function Candidates({
  onSelect,
  onHover,
}: {
  onSelect: (k: string, v: any) => void;
  onHover?: (k: string, designation: string | null) => void;
}) {
  const context = useContext(SystemContext);
  const reasons = useMemo(
    () => explainNoCandidates(context.system),
    [context.system],
  );
  return (
    <div className="break-all">
      {Object.entries(context.system.candidates).map(([k, v]) => {
        const selected = v.findIndex(
          (c) =>
            c?.designation ==
            (context.system.components as any)[k]?.designation,
        );
        return (
          <div key={k}>
            <Candidate
              system={context.system}
              kind={k}
              values={v}
              reason={(reasons as Record<string, string>)[k]}
              selected={selected}
              setSelected={(i) => onSelect(k, v[i])}
              setHovered={(i) =>
                onHover?.(k, i == null ? null : v[i]?.designation)
              }
            />
          </div>
        );
      })}
    </div>
  );
}

function Candidate({
  system,
  kind,
  values,
  reason,
  selected,
  setSelected,
  setHovered,
}: {
  system: System;
  kind: string;
  values: any[];
  reason?: string;
  selected: number;
  setSelected: (i: number) => void;
  setHovered: (i: number | null) => void;
}) {
  const model = getComponentModel(kind);
  const hasAdvanced = Boolean(
    Object.entries(model.params).find(([_, v]) => v.advanced)?.length,
  );
  const [showMore, setShowMore] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // a link from the report (…#candidates-fconverter) arrives before the
  // system is loaded from localStorage, so the browser finds no anchor to
  // scroll to; the list scrolls itself into view once it is shown
  useEffect(() => {
    if (location.hash == `#candidates-${kind}`) {
      document.getElementById(`candidates-${kind}`)?.scrollIntoView();
    }
  }, [kind]);

  return (
    <>
      <div className="flex scroll-mt-4 p-2" id={`candidates-${kind}`}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-expanded={!collapsed}
          className="flex flex-nowrap cursor-pointer rounded"
        >
          {collapsed ? (
            <ChevronRightIcon className="h-6 text-gray-500" />
          ) : (
            <ChevronDownIcon className="h-6 text-gray-500" />
          )}
          <div className="group-title">
            {`${model.title} (${values.length})`}
          </div>
        </button>
        {!collapsed && hasAdvanced && values.length != 0 ? (
          <>
            <div className="grow" />
            <button
              className="btn btn-sm flex-none"
              aria-expanded={showMore}
              onClick={() => setShowMore(!showMore)}
              data-testid={`${kind}.<more>`}
            >
              {showMore ? "Fewer details" : "More details"}
            </button>
          </>
        ) : null}
      </div>
      {!collapsed && values.length == 0 && reason ? (
        <div
          className="px-2 pb-2 text-sm text-gray-500 break-normal"
          data-testid={`${kind}.<reason>`}
        >
          {reason}
        </div>
      ) : null}
      <div>
        {values
          .filter(() => !collapsed)
          .map((v, i) => {
            const updatedModel = customizeModel(model, v);
            const shown = Object.keys(updatedModel.params).filter(
              (k) => !updatedModel.params[k].hidden,
            );
            // key values first, in bold; the rest smaller below them
            const keyParams = (updatedModel.keyParams ?? []).filter((k) =>
              shown.includes(k as string),
            ) as string[];
            const colorClass: string =
              model.kind == "emachine" &&
              system.candidates.emachine &&
              (selected == i || !system.components.emachine)
                ? "border-b-3 p-1 " +
                  findColorEntry(system.candidates.emachine, v)[0]
                : "";
            return (
              <div
                key={i}
                className={
                  "mb-2 rounded border " +
                  (selected == i
                    ? "border-blue-400 bg-blue-50/40"
                    : "border-gray-200 bg-white hover:border-blue-400")
                }
                onClick={() => setSelected(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                <div className="flex flex-wrap items-center gap-x-3 px-2 pt-1">
                  {/* the radio itself selects, also from the keyboard; the
                      click stays here so the row does not select twice */}
                  <label
                    data-testid={`${kind}[${i}].label.<selected>`}
                    className={"text-sm " + colorClass}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="radio"
                      name={`candidate-${kind}`}
                      aria-label={`Select ${v.designation ?? `candidate ${i + 1}`}`}
                      checked={selected == i}
                      onChange={() => setSelected(i)}
                      className="m-1"
                      data-testid={`${kind}[${i}].<selected>`}
                    />
                    Select
                  </label>
                  {shown.includes("designation") ? (
                    <div
                      className="min-w-0 text-xs break-all text-gray-500"
                      data-testid={`${kind}[${i}].designation`}
                    >
                      {v.designation}
                    </div>
                  ) : null}
                </div>
                <dl className="grid grid-cols-3 px-2 lg:grid-cols-5">
                  {keyParams.map((k) => (
                    <Param
                      key={k}
                      id={`${kind}[${i}].${k}`}
                      model={updatedModel.params[k]}
                      value={v[k]}
                      emphasis
                    />
                  ))}
                </dl>
                <dl className="grid grid-cols-3 px-2 pb-1 sm:grid-cols-4 lg:grid-cols-8">
                  {shown
                    .filter((k) => !keyParams.includes(k) && k != "designation")
                    .filter((k) => showMore || !updatedModel.params[k].advanced)
                    .map((k) => (
                      <Param
                        key={k}
                        id={`${kind}[${i}].${k}`}
                        model={updatedModel.params[k]}
                        value={v[k]}
                      />
                    ))}
                </dl>
              </div>
            );
          })}
      </div>
    </>
  );
}

function Param({
  id,
  model,
  value,
  emphasis,
}: {
  id: string;
  model: ComponentParam;
  value: any;
  emphasis?: boolean;
}) {
  return (
    <div className="min-w-0 p-1">
      <dt className="text-xs break-normal text-gray-500">{model.label}</dt>
      <dd
        className={
          "break-normal " +
          (emphasis ? "font-medium text-slate-900" : "text-sm text-slate-700")
        }
        data-testid={id}
      >
        {renderComponentParam(model, value)}
      </dd>
    </div>
  );
}
