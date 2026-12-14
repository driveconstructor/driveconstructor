import {
  ComponentsType,
  customizeModel,
  getComponentModel,
  renderComponentParam,
} from "@/model/component";
import { getSystemParamModel, SystemParamsType } from "@/model/system-params";
import { formatNumber } from "@/model/utils";
import { ArrowLeftStartOnRectangleIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import { useContext } from "react";
import Graph from "../Graph";
import Schema from "../Schema";
import { SystemContext } from "../System";
import { ReportExtension } from "./ReportExtension";

export default function SystemReport() {
  const context = useContext(SystemContext);
  const { system, model } = context;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 pb-2">
        <h2 className="section-title">Report</h2>
        <Link
          className="btn btn-sm"
          href={`/systems/${model.kind}?id=${system.id}`}
          data-testid="go-back-link"
        >
          <ArrowLeftStartOnRectangleIcon width={16} height={16} />
          Back to inputs
        </Link>
      </div>
      {system.params ? (
        <div>
          <div className="grid gap-2 lg:grid-cols-2">
            <div>
              <Schema model={model} />
              <SystemParams params={system.params} />
            </div>
            <div>
              <Graph />
            </div>
          </div>

          <div className="grid gap-2 pt-2 lg:grid-cols-3">
            <ComponentParams components={system.components} />
          </div>
        </div>
      ) : (
        <div className="text-red-700" role="alert">
          Sizing is incomplete!
        </div>
      )}
      <ReportExtension />
    </>
  );
}

function SystemParams({ params }: { params: SystemParamsType }) {
  return (
    <section className="mt-2 rounded border border-gray-200 bg-white p-2">
      <h3 className="group-title">System parameters</h3>
      <dl className="grid grid-cols-2 sm:grid-cols-3">
        {Object.entries(params).map(([k, v]) => {
          const model = getSystemParamModel(k);
          return (
            <div key={k} className="min-w-0 p-1">
              <dt className="text-xs text-gray-500">{model.label}</dt>
              <dd className="font-semibold text-slate-900" data-testid={k}>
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
            className="rounded border border-gray-200 bg-white p-2"
          >
            <h3 className="group-title pb-1">{model.title}</h3>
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
