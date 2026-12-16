"use client";

import { getApplicationType } from "@/model/application";
import {
  createNamedSystem,
  deleteSystem,
  getDrafts,
  getSystems,
  saveSystem,
  saveSystems,
  updateSystem,
} from "@/model/store";
import { customizeModel, getModel, System } from "@/model/system";
import {
  getSystemParamModel,
  SystemParamsModel,
  SystemParamsType,
} from "@/model/system-params";
import { formatNumber } from "@/model/utils";
import {
  ArrowDownIcon,
  ArrowDownOnSquareStackIcon,
  ArrowUpOnSquareStackIcon,
  ClipboardDocumentCheckIcon,
  PrinterIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useDialog } from "../Dialog";
import Schema from "../systems/[kind]/Schema";
import ComparisonGraph from "./ComparisonGraph";
import ComparisonTable from "./ComparisonTable";
import { exportFileName } from "./export";

function nonNullParams(systems: System[], selected: string[]) {
  return Object.keys(SystemParamsModel).filter(
    (k) =>
      systems
        .filter((s) => selected.includes(s.id))
        .filter((s) => s.params != null)
        .flatMap((s) => (s.params as any)[k])
        .filter((v) => v == null).length == 0,
  );
}

export function MySystems() {
  const [systems, setSystems] = useState(undefined as System[] | undefined);
  const [drafts, setDrafts] = useState([] as System[]);
  // systems removed by the last delete, until it is undone or dismissed
  const [deleted, setDeleted] = useState([] as System[]);
  const [selected, setSelected] = useState([] as string[]);
  // parameters the user unchecked in the comparison
  const [excludedParams, setExcludedParams] = useState([] as string[]);

  useEffect(() => {
    // localStorage is only available in the browser, so systems are
    // loaded after hydration rather than during the static prerender
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSystems(getSystems());
    setDrafts(getDrafts());
  }, []);

  useEffect(() => {
    if (typeof systems != "undefined") {
      saveSystems(systems);
    }
  }, [systems]);

  if (typeof systems == "undefined") {
    return;
  }

  // a new selection starts with every available parameter checked
  function changeSelection(newSelected: string[]) {
    setSelected(newSelected);
    setExcludedParams([]);
  }

  const availableParams = nonNullParams(systems, selected);
  const includedParams = availableParams.filter(
    (k) => !excludedParams.includes(k),
  );
  // never compare fewer than 3 parameters, e.g. after an import removes some
  const comparableParams =
    includedParams.length >= 3 ? includedParams : availableParams;
  const sortedSystems = [...systems].sort(
    (a, b) => b.timeUpdated - a.timeUpdated,
  );
  // the ticked systems that are still in the list
  const exported = systems.filter((s) => selected.includes(s.id));
  // systems without results can be selected (e.g. by "Select all", for export
  // or delete) but can't be compared
  const comparedSystems = sortedSystems.filter(
    (s) => selected.includes(s.id) && s.params != null,
  );

  const comparedModel = Object.fromEntries(
    Object.entries(SystemParamsModel).filter(([k]) =>
      comparableParams.includes(k),
    ),
  );

  // a pump and a winch can't be compared on the same scale
  const applications = [
    ...new Set(comparedSystems.map((s) => getApplicationType(s.kind))),
  ];
  // why no comparison is shown, if none is
  const noComparison =
    comparedSystems.length <= 1
      ? "Tick 2 or more systems with results to compare them"
      : applications.length > 1
        ? "Tick systems of one application to compare them"
        : null;

  return (
    <div>
      {/* printing this page prints the comparison only */}
      <div className="print:hidden">
        <Toolbox
          systems={systems}
          setSystems={setSystems}
          selected={selected}
          setSelected={changeSelection}
          onDelete={setDeleted}
          exported={exported}
          noComparison={noComparison}
        />
        <div
          className="flex flex-wrap items-center gap-2 pb-4 text-sm text-gray-600"
          data-testid="browser-only"
        >
          Systems are kept in this browser only. Export them to a file to keep
          them safe or to move them to another computer.
        </div>
        {deleted.length > 0 ? (
          <div
            className="mb-2 flex items-center gap-2 rounded border border-gray-300 bg-gray-50 p-2 text-sm"
            role="status"
            data-testid="undo-delete"
          >
            Deleted {deleted.length}{" "}
            {deleted.length == 1 ? "system" : "systems"}.
            <button
              className="underline"
              onClick={() => {
                // an import after the delete may have brought some back
                setSystems([
                  ...systems,
                  ...deleted.filter((d) => !systems.some((s) => s.id == d.id)),
                ]);
                setDeleted([]);
              }}
            >
              Undo
            </button>
            <button
              className="ml-auto underline"
              onClick={() => setDeleted([])}
            >
              Dismiss
            </button>
          </div>
        ) : null}
        {drafts.length > 0 ? (
          <Drafts
            drafts={drafts}
            onSave={(draft, name) => {
              const saved = updateSystem(createNamedSystem(draft.id, name));
              saveSystem(saved);
              deleteSystem(draft.id);
              setDrafts(drafts.filter((d) => d.id != draft.id));
              setSystems([...systems, saved]);
            }}
            onDiscard={(draft) => {
              deleteSystem(draft.id);
              setDrafts(drafts.filter((d) => d.id != draft.id));
            }}
          />
        ) : null}
        <div className="flex-col">
          {sortedSystems.map((v, index) => (
            <SystemRow
              key={v.id}
              index={index}
              system={v}
              selected={selected}
              setSelected={changeSelection}
            />
          ))}
        </div>
      </div>
      {/* room between the comparison and the footer */}
      <div className="pb-12 print:pb-0">
        <div className="flex flex-wrap items-center gap-3 pt-6 pb-2">
          <h2 id="comparison" className="section-title scroll-mt-4">
            Comparison
          </h2>
          {comparedSystems.length > 1 && applications.length == 1 ? (
            <>
              <span className="text-sm text-gray-600">
                {comparedSystems.length} {applications[0]} systems
              </span>
              <button className="btn btn-sm" onClick={() => window.print()}>
                <PrinterIcon width={16} height={16} aria-hidden />
                Print or save as PDF
              </button>
            </>
          ) : null}
        </div>
        {comparedSystems.length <= 1 ? (
          <div>Select 2 and more systems to compare...</div>
        ) : applications.length > 1 ? (
          <div data-testid="compare-one-application">
            Compare systems of one application: the selection holds{" "}
            {applications.join(" and ")} systems.
          </div>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-3 print:hidden">
                <ParameterSelection
                  availableParams={availableParams}
                  comparableParams={comparableParams}
                  excludedParams={excludedParams}
                  setExcludedParams={setExcludedParams}
                />
              </div>
              {/* the values table under the diagram, as on the printed page */}
              <div className="space-y-4 lg:col-span-9">
                <div>
                  <div className="text-sm text-gray-600">
                    The outer edge is the best value: for price, size, weight
                    and THD, the lowest of the compared systems.
                  </div>
                  <ComparisonGraph
                    systems={comparedSystems}
                    model={comparedModel}
                  />
                </div>
                <ComparisonTable
                  systems={comparedSystems}
                  model={comparedModel}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SystemRow({
  index,
  system,
  selected,
  setSelected,
}: {
  index: number;
  system: System;
  selected: string[];
  setSelected: (selected: string[]) => void;
}) {
  const model = customizeModel(getModel(system.kind), system);
  return (
    <div className="mb-2 grid rounded border border-gray-200 bg-white lg:grid-cols-12">
      <div className="border-gray-200 p-2 lg:col-span-3 lg:border-r">
        <div className="flex items-center">
          <input
            type="checkbox"
            className="m-1"
            aria-label={`Select ${system.name}`}
            disabled={system.params == null}
            checked={selected.includes(system.id)}
            onChange={(e) =>
              e.target.checked
                ? setSelected([...selected, system.id])
                : setSelected(selected.filter((v) => v != system.id))
            }
            data-testid={`system[${index}].<select>`}
          />
          {/* the name opens the system; Rename and Duplicate are on its page */}
          <Link
            className="m-1 font-medium text-blue-700 underline-offset-2 hover:underline"
            href={`/systems/${system.kind}?id=${system.id}`}
            data-testid={`system[${index}].<name>`}
          >
            {system.name}
          </Link>
        </div>
        <Schema model={model} />
        <div className="text-xs text-gray-500">
          Updated: {new Date(system.timeUpdated).toLocaleString()}
        </div>
      </div>
      <div className="p-2 lg:col-span-9">
        {system.params == null ? null : (
          <SystemParams index={index} params={system.params} />
        )}
      </div>
    </div>
  );
}

function Drafts({
  drafts,
  onSave,
  onDiscard,
}: {
  drafts: System[];
  onSave: (draft: System, name: string) => void;
  onDiscard: (draft: System) => void;
}) {
  const { askName, askConfirm } = useDialog();
  return (
    <div className="mb-4 border border-amber-400 bg-amber-50 p-2">
      <div className="pb-1 font-semibold text-amber-900">Unsaved drafts</div>
      <div className="pb-2 text-sm text-gray-600">
        A draft is replaced when you start a new system of the same topology.
        Save it to keep it.
      </div>
      {drafts.map((d, index) => (
        <div
          key={d.id}
          className="flex flex-wrap items-center gap-2 py-1"
          data-testid={`draft[${index}]`}
        >
          <Schema model={customizeModel(getModel(d.kind), d)} />
          <div className="grow">
            <div>{getModel(d.kind).title}</div>
            <div className="text-xs text-gray-600">
              Changed {new Date(d.timeUpdated).toLocaleString()}
            </div>
          </div>
          <Link className="btn btn-sm" href={`/systems/${d.kind}?id=${d.id}`}>
            Open
          </Link>
          <button
            className="btn btn-sm"
            onClick={async () => {
              const name = await askName({
                title: "Save draft",
                details: getModel(d.kind).title,
                value: `New ${getApplicationType(d.kind)} system`,
                confirmLabel: "Save",
                taken: getSystems().map((s) => s.name),
              });
              if (name) {
                onSave(d, name);
              }
            }}
          >
            Save
          </button>
          <button
            className="btn btn-sm"
            onClick={async () => {
              if (
                await askConfirm({
                  title: "Discard draft?",
                  message: `The unsaved draft of “${getModel(d.kind).title}” is removed. This cannot be undone.`,
                  confirmLabel: "Discard",
                  danger: true,
                })
              ) {
                onDiscard(d);
              }
            }}
          >
            Discard
          </button>
        </div>
      ))}
    </div>
  );
}

function ParameterSelection({
  availableParams,
  comparableParams,
  excludedParams,
  setExcludedParams,
}: {
  availableParams: string[];
  comparableParams: string[];
  excludedParams: string[];
  setExcludedParams: (excluded: string[]) => void;
}) {
  return (
    <div className="flow text-sm">
      <h3 className="group-title pb-1">Parameter selection (minimum 3)</h3>
      {Object.entries(SystemParamsModel)
        .filter(([k, _]) => availableParams.includes(k))
        .map(([k, v]) => {
          return (
            <label key={k} className="flex items-center">
              <input
                type="checkbox"
                checked={comparableParams.includes(k)}
                className="m-1"
                onChange={(e) => {
                  if (e.target.checked) {
                    setExcludedParams(excludedParams.filter((c) => c != k));
                  } else if (comparableParams.length > 3) {
                    setExcludedParams([...excludedParams, k]);
                  }
                }}
              />
              {v.label}
            </label>
          );
        })}
    </div>
  );
}

function Toolbox({
  systems,
  setSystems,
  selected,
  setSelected,
  onDelete,
  exported,
  noComparison,
}: {
  systems: System[];
  setSystems: (systems: System[]) => void;
  selected: string[];
  setSelected: (selected: string[]) => void;
  onDelete: (deleted: System[]) => void;
  // the ticked systems that are still in the list
  exported: System[];
  // why there is no comparison to go to, or null when there is one
  noComparison: string | null;
}) {
  const iconAttributes = {
    width: 18,
    height: 18,
    "aria-hidden": true,
  };
  const buttonClassName = "btn btn-sm";
  const { askConfirm, tell } = useDialog();

  return (
    // as on the design page: the title, then one action bar with the actions
    // on the ticked systems on the left and the file actions on the right
    <div className="pt-3 pb-2">
      <h1 className="page-title">My systems</h1>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          className={buttonClassName}
          disabled={systems.length == 0}
          onClick={() => {
            if (selected.length == systems.length) {
              setSelected([]);
            } else {
              setSelected(systems.map((s) => s.id));
            }
          }}
        >
          <ClipboardDocumentCheckIcon {...iconAttributes} />
          {selected.length == systems.length && systems.length > 0
            ? "Deselect all"
            : "Select all"}
        </button>

        <button
          className={buttonClassName}
          disabled={selected.length == 0}
          onClick={async () => {
            const removed = systems.filter((s) => selected.includes(s.id));
            if (
              await askConfirm({
                title:
                  removed.length == 1
                    ? "Delete 1 system?"
                    : `Delete ${removed.length} systems?`,
                message: "You can undo this until you leave the page.",
                items: removed.map((s) => s.name),
                confirmLabel: "Delete",
                danger: true,
              })
            ) {
              onDelete(removed);
              setSystems(systems.filter((s) => !selected.includes(s.id)));
              setSelected([]);
            }
          }}
        >
          <TrashIcon {...iconAttributes} />
          Delete selected
        </button>
        {/* a spacer: when the bar fits on one line it pushes the page's own
              action to the right; when the bar wraps, it stays at the end of
              the first line and the action starts the next one at the left */}
        <div className="grow" aria-hidden />
        <div className="flex flex-wrap gap-2">
          {/* the input stays in the tab order, hidden only visually, so the
              keyboard opens the file dialog too */}
          <label
            title="Import"
            className={`${buttonClassName} focus-within:outline-2 focus-within:outline-blue-600`}
          >
            <ArrowDownOnSquareStackIcon {...iconAttributes} />
            Import
            <input
              id="file-import"
              className="sr-only"
              type="file"
              accept="application/json"
              data-testid="import"
              onChange={(e) => {
                const input = e.target;
                const reader = new FileReader();
                if (input.files != null && input.files.length > 0) {
                  reader.onload = async () => {
                    // allow importing the same file again
                    input.value = "";
                    if (typeof reader.result == "string") {
                      const imported = parseSystems(reader.result);
                      if (imported == null) {
                        await tell({
                          title: "Nothing to import",
                          message:
                            "The file does not contain systems exported from DriveConstructor.",
                        });
                        return;
                      }
                      const replaced = systems.filter((s) =>
                        imported.some((i) => i.id == s.id),
                      );
                      if (
                        replaced.length > 0 &&
                        !(await askConfirm({
                          title: "Replace your systems?",
                          message: `The file holds newer copies of ${
                            replaced.length == 1
                              ? "1 of your systems"
                              : `${replaced.length} of your systems`
                          }:`,
                          items: replaced.map((s) => s.name),
                          confirmLabel: "Replace",
                          danger: true,
                        }))
                      ) {
                        return;
                      }
                      setSystems([
                        // keep non-matching systems
                        ...systems.filter(
                          (s) => !imported.map((i) => i.id).includes(s.id),
                        ),
                        ...imported,
                      ]);
                    }
                  };
                  reader.readAsText(input.files[0]);
                }
              }}
            ></input>
          </label>
          {/* one export: the ticked systems, or all when none is ticked,
                to a dated file, so a new export never overwrites the last */}
          <button
            className={buttonClassName}
            disabled={systems.length == 0}
            onClick={() =>
              saveSelectedSystems(
                exportFileName(new Date()),
                exported.length > 0 ? exported : systems,
              )
            }
            data-testid="export"
          >
            <ArrowUpOnSquareStackIcon width={16} height={16} aria-hidden />
            {exported.length > 0
              ? `Export ${exported.length} selected`
              : "Export all"}
          </button>
          {/* the comparison is below the list, out of sight with many
              systems; without one the button is disabled with the reason */}
          {noComparison == null ? (
            <a className={buttonClassName} href="#comparison">
              <ArrowDownIcon width={14} height={14} aria-hidden />
              Go to comparison
            </a>
          ) : (
            <button className={buttonClassName} disabled title={noComparison}>
              <ArrowDownIcon width={14} height={14} aria-hidden />
              Go to comparison
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SystemParams({
  index,
  params,
}: {
  index: number;
  params: SystemParamsType;
}) {
  return (
    <dl className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5">
      {Object.entries(params).map(([k, v]) => {
        const model = getSystemParamModel(k);
        return (
          <div key={k} className="min-w-0 p-1">
            <dt className="text-xs break-normal text-gray-500">
              {model.label}
            </dt>
            <dd
              className="text-sm text-slate-900"
              data-testid={`system[${index}][${k}]`}
            >
              {v == null ? "N/A" : formatNumber(v, model.precision)}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

// returns null unless the text is a JSON array of systems of known kinds
function parseSystems(text: string): System[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed)) {
    return null;
  }
  const valid = parsed.every((s) => {
    if (
      typeof s?.id != "string" ||
      typeof s?.name != "string" ||
      typeof s?.kind != "string"
    ) {
      return false;
    }
    try {
      getModel(s.kind);
      return true;
    } catch {
      return false;
    }
  });
  return valid ? (parsed as System[]) : null;
}

function saveSelectedSystems(file: string, systems: System[]) {
  const link = document.createElement("a");
  link.download = file;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.href = `data:application/json,${encodeURIComponent(JSON.stringify(systems))}`;
  link.click();
}
