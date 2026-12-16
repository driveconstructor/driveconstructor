import {
  ComponentsType,
  customizeModel,
  getComponentModel,
  renderComponentParam,
} from "@/model/component";
import { System, SystemModel } from "@/model/system";
import { getSystemParamModel, SystemParamsType } from "@/model/system-params";
import { formatNumber } from "@/model/utils";
import {
  ArrowLeftStartOnRectangleIcon,
  ExclamationCircleIcon,
  PrinterIcon,
} from "@heroicons/react/24/solid";
import Link from "next/link";
import { useContext } from "react";
import { elementLabel } from "../element-label";
import Graph from "../Graph";
import { systemProgress } from "../progress";
import Schema from "../Schema";
import { SystemContext } from "../System";
import { formatDate, renderInputValue } from "./report-values";
import { ReportExtension } from "./ReportExtension";

// A page to hand in: what was asked (inputs), what was chosen (components)
// and what it gives (system parameters, chart), with the date. It prints on
// its own; an incomplete system lists what is missing instead of results.
export default function SystemReport() {
  const context = useContext(SystemContext);
  const { system, model } = context;
  const back = `/systems/${model.kind}?id=${system.id}`;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 pb-2">
        <h2 className="section-title">Report</h2>
        <div className="text-sm text-gray-600" data-testid="report-date">
          Last changed {formatDate(system.timeUpdated)}
        </div>
        <Link className="btn btn-sm" href={back} data-testid="go-back-link">
          <ArrowLeftStartOnRectangleIcon width={16} height={16} />
          Back to inputs
        </Link>
        {system.params ? (
          <button className="btn btn-sm" onClick={() => window.print()}>
            <PrinterIcon width={16} height={16} />
            Print or save as PDF
          </button>
        ) : null}
      </div>
      {system.params ? (
        <div>
          <div className="grid gap-2 lg:grid-cols-2 print:grid-cols-2">
            <div>
              <Schema model={model} />
              <SystemParams params={system.params} />
            </div>
            <div>
              <Graph />
            </div>
          </div>

          <h3 className="group-title pt-4 pb-1">Chosen components</h3>
          <div className="grid gap-2 lg:grid-cols-3 print:grid-cols-3">
            <ComponentParams components={system.components} />
          </div>
        </div>
      ) : (
        <Missing system={system} back={back} />
      )}
      <h3 className="group-title pt-4 pb-1">Inputs</h3>
      <div className="grid gap-2 lg:grid-cols-3 print:grid-cols-3">
        <InputParams model={model} system={system} />
      </div>
      <ReportExtension />
    </>
  );
}

// what the student still has to do, each with a link back to it
function Missing({ system, back }: { system: System; back: string }) {
  const { steps, next } = systemProgress(system);
  const open = steps.filter((s) => s.status != "picked");
  return (
    <div
      className="rounded border border-amber-500 bg-amber-50 p-3 text-amber-900"
      role="alert"
      data-testid="report-incomplete"
    >
      <div className="flex items-center gap-1 font-semibold">
        <ExclamationCircleIcon className="h-5" aria-hidden />
        The system is not complete yet, so it has no results.
      </div>
      {next ? <p className="pt-1">{next}.</p> : null}
      <ul className="list-disc pt-1 pl-6">
        {open.map((s) => (
          <li key={s.kind}>
            <Link
              className="underline"
              href={`${back}#candidates-${s.kind}`}
              data-testid={`report-missing.${s.kind}`}
            >
              {s.title}
            </Link>
            {s.status == "none"
              ? ": no candidate fits the inputs"
              : s.status == "waiting"
                ? ": after the ones above"
                : ": choose one"}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SystemParams({ params }: { params: SystemParamsType }) {
  return (
    <section className="mt-2 rounded border border-gray-200 bg-white p-2 break-inside-avoid">
      <h3 className="group-title">System parameters</h3>
      <dl className="grid grid-cols-2 sm:grid-cols-3">
        {Object.entries(params).map(([k, v]) => {
          const model = getSystemParamModel(k);
          return (
            <div key={k} className="min-w-0 p-1">
              <dt className="text-xs text-gray-500">{model.label}</dt>
              <dd className="font-medium text-slate-900" data-testid={k}>
                {v == null ? "N/A" : formatNumber(v, model.precision)}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function ComponentParams({ components }: { components: ComponentsType }) {
  return (
    <>
      {Object.entries(components).map(([kind, v]) => {
        const model = customizeModel(getComponentModel(kind), v);
        return (
          <section
            key={kind}
            className="rounded border border-gray-200 bg-white p-2 break-inside-avoid"
          >
            <h4 className="group-title pb-1">{model.title}</h4>
            <dl className="divide-y divide-gray-100 text-sm">
              {Object.entries(model.params)
                .filter(([_, p]) => !p.hidden)
                .map(([n, p]) => (
                  <div key={n} className="grid grid-cols-2 gap-2 py-0.5">
                    <dt className="text-gray-600">{p.label}</dt>
                    <dd
                      className="break-all text-slate-900"
                      data-testid={`${kind}[${n}]`}
                    >
                      {renderComponentParam(p, (v as any)[n])}
                    </dd>
                  </div>
                ))}
            </dl>
          </section>
        );
      })}
    </>
  );
}

// the values the student entered or chose, per schema element, under the
// names the schema shows
function InputParams({
  model,
  system,
}: {
  model: SystemModel;
  system: System;
}) {
  return (
    <>
      {Object.entries(model.input)
        .filter(([_, element]) => Object.keys(element.params).length > 0)
        .map(([name, element]) => {
          const values = (system.input as Record<string, any>)[name] ?? {};
          return (
            <section
              key={name}
              className="rounded border border-gray-200 bg-white p-2 break-inside-avoid"
            >
              <h4 className="group-title pb-1">{elementLabel(model, name)}</h4>
              <dl className="divide-y divide-gray-100 text-sm">
                {Object.entries(element.params)
                  .filter(([_, p]) => !p.hidden)
                  .map(([k, p]) => (
                    <div key={k} className="grid grid-cols-2 gap-2 py-0.5">
                      <dt className="text-gray-600">{p.label}</dt>
                      <dd
                        className="break-all text-slate-900"
                        data-testid={`input.${name}[${k}]`}
                      >
                        {renderInputValue(p, values[k])}
                      </dd>
                    </div>
                  ))}
              </dl>
            </section>
          );
        })}
    </>
  );
}
