"use client";

import { getApplicationType } from "@/model/application";
import {
  createNamedSystem,
  createSystem,
  deleteSystem,
  draftId,
  duplicateSystem,
  findSystem,
  getDraft,
  getSystems,
  isDraft,
  saveSystem,
  SystemContextType,
  updateSystem,
} from "@/model/store";
import {
  customizeModel,
  getModel,
  SystemKind,
  System as SystemType,
} from "@/model/system";
import { packValues, unpackValues } from "@/model/system-utils";
import {
  ArrowDownTrayIcon,
  ArrowLeftStartOnRectangleIcon,
  CheckIcon,
  DocumentDuplicateIcon,
  DocumentTextIcon,
  LinkIcon,
  PlusIcon,
  PrinterIcon,
  TagIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createContext, useEffect, useRef, useState } from "react";
import { useDialog } from "../../Dialog";
import Input from "./Input";
import { systemProgress } from "./progress";
import SystemReport from "./report/SystemReport";

export const SystemContext = createContext({} as SystemContextType);

export default function System({
  kind,
  showReport,
}: {
  kind: SystemKind;
  showReport: boolean;
}) {
  const [system, setSystem] = useState(undefined as SystemType | undefined);
  // the id in the address is not stored in this browser
  const [missing, setMissing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  // an input has an error, so what is on screen is not the system
  const [invalid, setInvalid] = useState(false);
  // counts "New system" clicks, so the inputs start afresh (no errors)
  const [fresh, setFresh] = useState(0);
  const loadedId = useRef(null as string | null);
  const router = useRouter();
  const { askName, askConfirm } = useDialog();

  const searchParams = useSearchParams();
  useEffect(() => {
    const values = searchParams.get("values");
    if (values != null) {
      // a link with values (from an exercise or a shared system) starts a
      // new draft, so the student is asked before their own draft is lost
      const open = () => {
        const system = createSystem(getModel(kind), unpackValues(values));
        router.replace(`/systems/${kind}/?id=${system.id}`);
      };
      if (getDraft(kind) == null) {
        open();
        return;
      }
      // the answer comes later; a re-run of this effect, or leaving the
      // page, closes the dialog and drops it
      let current = true;
      const asked = new AbortController();
      askConfirm({
        title: "Replace your draft?",
        message:
          "The link opens new values. Your unsaved draft of this topology will be replaced.",
        confirmLabel: "Replace draft",
        danger: true,
        signal: asked.signal,
      }).then((replace) => {
        if (!current) {
          return;
        }
        if (replace) {
          open();
        } else {
          router.replace(`/systems/${kind}/?id=draft_${kind}`);
        }
      });
      return () => {
        current = false;
        asked.abort();
      };
    }

    // no id: the topology's unsaved draft
    const id = searchParams.get("id") ?? draftId(kind);
    // localStorage is only available in the browser, so the system is
    // loaded after hydration rather than during the static prerender
    const found = findSystem(id);
    if (found == null && id == draftId(kind)) {
      // the draft was discarded or saved: its slot starts a fresh one
      const fresh = createSystem(getModel(kind));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMissing(false);
      setSystem(fresh);
      router.replace(`/systems/${kind}/?id=${fresh.id}`);
      return;
    }
    if (found != null && found.kind != kind) {
      // a system opened under another topology's address
      router.replace(
        `/systems/${found.kind}/${showReport ? "report/" : ""}?id=${found.id}`,
      );
      return;
    }
    setMissing(found == null);
    setSystem(found ?? undefined);
  }, [kind, router, searchParams, askConfirm, showReport]);

  useEffect(() => {
    if (system == null) {
      return;
    }
    saveSystem(updateSystem(system));
    // a short note after each change, but not when a system is opened
    if (loadedId.current != system.id) {
      loadedId.current = system.id;
      return;
    }
    setSaved(true);
    const timer = setTimeout(() => setSaved(false), 1500);
    return () => clearTimeout(timer);
  }, [system]);

  if (missing) {
    return <NotFound kind={kind} />;
  }

  if (typeof system == "undefined") {
    return;
  }

  const model = getModel(kind);

  const context: SystemContextType = {
    model: customizeModel(model, system),
    system,
  };

  async function handleClick(system: SystemType) {
    const draft = isDraft(system);
    const newName = await askName({
      title: draft ? "Save system" : "Rename system",
      details: model.title,
      value: draft ? `New ${getApplicationType(kind)} system` : system.name,
      confirmLabel: draft ? "Save" : "Rename",
      taken: getSystems()
        .filter((s) => s.id != system.id)
        .map((s) => s.name),
    });
    if (newName) {
      if (isDraft(system)) {
        const newSystem = createNamedSystem(system.id, newName);
        // the draft is saved now, so it is no longer listed as unsaved
        deleteSystem(system.id);
        setSystem(newSystem);
        router.push(`/systems/${kind}/?id=${newSystem.id}`);
      } else {
        setSystem({ ...system, name: newName });
      }
    }
  }

  const iconAttributes = {
    width: 18,
    height: 18,
    "data-testid": "save-icon",
  };
  const { next } = systemProgress(system);

  return (
    <div>
      {/* the topology as the page title; below it one action bar: the
          system's name and what can be done with it on the left, the page's
          own main action on the right */}
      <div className="pt-3 pb-2">
        <h1 className="page-title">{model.title}</h1>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div
            className={
              "text-sm " + (isDraft(system) ? "text-gray-500" : "font-medium")
            }
            data-testid="system-name"
          >
            {system.name}
          </div>
          <button
            // a draft is saved only when complete and valid; a saved system
            // can be renamed in any state
            disabled={isDraft(system) && (next != null || invalid)}
            className="btn btn-sm"
            onClick={() => handleClick(system)}
            title={
              !isDraft(system)
                ? undefined
                : invalid
                  ? "Fix the input error to save"
                  : next != null
                    ? `${next} to save`
                    : undefined
            }
            data-testid="save"
          >
            {isDraft(system) ? (
              <ArrowDownTrayIcon {...iconAttributes} />
            ) : (
              <TagIcon {...iconAttributes} />
            )}
            {isDraft(system) ? "Save" : "Rename"}
          </button>
          {/* a variant to compare: the copy opens, ready to change; a draft
              is saved first, so it shows the button disabled with the reason */}
          <button
            className="btn btn-sm"
            // the copy is what is on screen, so not while an input has an
            // error
            disabled={isDraft(system) || invalid}
            title={
              isDraft(system)
                ? "Save the system to duplicate it"
                : invalid
                  ? "Fix the input error to duplicate"
                  : undefined
            }
            onClick={async () => {
              const name = await askName({
                title: "Duplicate system",
                details: (
                  <>
                    A copy of <b>{system.name}</b> opens, ready to change.
                  </>
                ),
                value: system.name + " copy",
                confirmLabel: "Duplicate",
                taken: getSystems().map((s) => s.name),
              });
              if (name) {
                const copy = duplicateSystem(system, name);
                setSystem(copy);
                router.push(`/systems/${kind}/?id=${copy.id}`);
              }
            }}
            data-testid="duplicate"
          >
            <DocumentDuplicateIcon width={18} height={18} aria-hidden />
            Duplicate
          </button>
          <button
            className="btn btn-sm"
            title="Copy a link that opens these inputs"
            onClick={() => {
              const encoded = packValues(model, system);
              const url = window.location.href.split("?")[0];
              navigator.clipboard.writeText(url + "?values=" + encoded);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            aria-live="polite"
          >
            {copied ? (
              <CheckIcon width={18} height={18} />
            ) : (
              <LinkIcon width={18} height={18} />
            )}
            {copied ? "Link copied" : "Copy link"}
          </button>
          {/* a new draft with the default inputs: a saved system stays as
              it is, an edited unsaved draft is replaced, so only that asks */}
          <button
            className="btn btn-sm"
            onClick={async () => {
              if (
                getDraft(kind) != null &&
                !(await askConfirm({
                  title: "Start a new system?",
                  message:
                    "It starts with the default inputs. Your unsaved draft of this topology will be replaced.",
                  confirmLabel: "Replace draft",
                  danger: true,
                }))
              ) {
                return;
              }
              const newSystem = createSystem(model);
              setSystem(newSystem);
              setFresh(fresh + 1);
              router.push(`/systems/${kind}/?id=${newSystem.id}`);
            }}
          >
            <PlusIcon width={18} height={18} aria-hidden />
            New system
          </button>
          {/* a short note after each change, out of the bar's layout, so it
              never moves or wraps the buttons */}
          <div
            className={`pointer-events-none fixed bottom-4 left-4 z-10 rounded-lg bg-slate-800 px-3 py-1 text-sm text-white shadow transition-opacity print:hidden ${
              saved ? "opacity-100" : "opacity-0"
            }`}
            aria-live="polite"
            data-testid="saved-note"
          >
            {saved ? (isDraft(system) ? "Draft updated" : "Saved") : ""}
          </div>
          {/* a spacer: when the bar fits on one line it pushes the page's own
              action to the right; when the bar wraps, it stays at the end of
              the first line and the action starts the next one at the left */}
          <div className="grow" aria-hidden />
          <div className="flex flex-wrap gap-2">
            {showReport ? (
              <>
                <Link
                  className="btn btn-sm"
                  href={`/systems/${kind}?id=${system.id}`}
                  data-testid="go-back-link"
                >
                  <ArrowLeftStartOnRectangleIcon width={18} height={18} />
                  Back to inputs
                </Link>
                {system.params ? (
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => window.print()}
                  >
                    <PrinterIcon width={18} height={18} aria-hidden />
                    Print or save as PDF
                  </button>
                ) : null}
              </>
            ) : (
              <button
                disabled={next != null || invalid}
                title={
                  invalid
                    ? "Fix the input error to see the report"
                    : next != null
                      ? `${next} to see the report`
                      : undefined
                }
                className="btn btn-sm btn-primary"
                onClick={() =>
                  router.push(`/systems/${kind}/report/?id=${system.id}`)
                }
              >
                <DocumentTextIcon width={18} height={18} aria-hidden />
                Show report
              </button>
            )}
          </div>
        </div>
      </div>
      <SystemContext.Provider value={context}>
        {showReport ? (
          <SystemReport />
        ) : (
          <Input
            key={fresh}
            setSystem={setSystem}
            onInvalidChange={setInvalid}
          />
        )}
      </SystemContext.Provider>
    </div>
  );
}

// an address with a system this browser does not have: a deleted system, an
// old bookmark, or a link to one saved on another computer
function NotFound({ kind }: { kind: SystemKind }) {
  return (
    <div className="max-w-2xl pt-3 pb-8" data-testid="system-not-found">
      <h1 className="page-title">{getModel(kind).title}</h1>
      <h2 className="section-title pt-4">This system is not in this browser</h2>
      <p className="pt-2">
        Systems are kept in the browser where they were saved. This one may have
        been deleted, or saved on another computer or in another browser.
      </p>
      <p className="pt-2">
        To move systems between computers, export them on My systems there and
        import the file here. To share inputs, use Copy link on a system page:
        that link works anywhere.
      </p>
      <div className="flex flex-wrap gap-2 pt-4">
        <Link className="btn" href="/my-systems">
          My systems
        </Link>
        {/* the topology's draft slot: the student's own draft if there is
            one (never replaced from here), otherwise a fresh system */}
        <Link
          className="btn btn-primary"
          href={`/systems/${kind}/?id=${draftId(kind)}`}
          data-testid="not-found-draft"
        >
          <PlusIcon width={18} height={18} aria-hidden />
          {getDraft(kind) == null ? "New system" : "Open your draft"}
        </Link>
      </div>
    </div>
  );
}
