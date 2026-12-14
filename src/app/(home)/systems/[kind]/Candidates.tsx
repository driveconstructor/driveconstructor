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
import { useContext, useMemo, useState } from "react";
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

  return (
    <>
      <div className="flex scroll-mt-4 p-2" id={`candidates-${kind}`}>
        <div
          onClick={() => setCollapsed(!collapsed)}
          className="flex flex-nowrap cursor-pointer"
        >
          {collapsed ? (
            <ChevronRightIcon className="h-6 text-gray-500" />
          ) : (
            <ChevronDownIcon className="h-6 text-gray-500" />
          )}
          <div className="text-lg text-gray-500">
            {`${model.title} (${values.length})`}
          </div>
        </div>
        {!collapsed && hasAdvanced && values.length != 0 ? (
          <>
            <div className="grow" />
            <button
              className="btn flex-none text-sm lg:text-base"
              aria-expanded={showMore}
              onClick={() => setShowMore(!showMore)}
              data-testid={`${kind}.<more>`}
            >
              {showMore ? "Fewer columns" : "More columns"}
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
                  selected == i
                    ? "border border-blue-400 bg-slate-50"
                    : "border hover:border-blue-400"
                }
                onClick={() => setSelected(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                <div className="grid grid-cols-4 lg:grid-cols-8">
                  <div className="justify-self-center text-sm">
                    <label
                      data-testid={`${kind}[${i}].label.<selected>`}
                      className={colorClass}
                    >
                      <input
                        type="radio"
                        checked={selected == i}
                        onChange={() => {
                          /* no-op */
                        }}
                        className="m-1"
                        data-testid={`${kind}[${i}].<selected>`}
                      />
                      Select
                    </label>
                  </div>
                  {Object.keys(updatedModel.params)
                    .filter((k) => !updatedModel.params[k].hidden)
                    .filter((k) => showMore || !updatedModel.params[k].advanced)
                    .map((k, j) => (
                      <div key={j}>
                        <Param
                          id={`${kind}[${i}].${k}`}
                          model={updatedModel.params[k]}
                          value={v[k]}
                        />
                      </div>
                    ))}
                </div>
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
}: {
  id: string;
  model: ComponentParam;
  value: any;
}) {
  return (
    <div className="p-1">
      <div className="text-sm break-normal">{model.label}:</div>
      <div className="border break-normal" data-testid={id}>
        {renderComponentParam(model, value)}
      </div>
    </div>
  );
}
