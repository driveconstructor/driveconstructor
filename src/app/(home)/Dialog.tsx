"use client";

// Dialogs in the page instead of the browser's prompt(), confirm() and
// alert(): they say what is being decided (which systems a delete removes),
// check a name before they close, work where the browser blocks its own
// pop-ups (an iframe in a learning platform), and can be tested in every
// browser. One dialog at a time, asked through useDialog(), which returns a
// promise like the browser's functions return a value.

import { usePathname } from "next/navigation";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type NameRequest = {
  title: string;
  // what is named, e.g. the system that is copied
  details?: React.ReactNode;
  value: string;
  confirmLabel: string;
  // names already used; the current name of what is renamed is left out
  taken?: string[];
};

export type ConfirmRequest = {
  title: string;
  message: React.ReactNode;
  // the things the action applies to, e.g. the systems a delete removes
  items?: string[];
  confirmLabel: string;
  // an action that loses work is shown in red
  danger?: boolean;
  // closes the dialog as cancelled, e.g. when the page that asked is left
  signal?: AbortSignal;
};

export type MessageRequest = {
  title: string;
  message: React.ReactNode;
};

type Request =
  | ({ kind: "name" } & NameRequest)
  | ({ kind: "confirm" } & ConfirmRequest)
  | ({ kind: "message" } & MessageRequest);

type Answer = string | boolean | null;

type DialogApi = {
  // the entered name, or null when cancelled
  askName: (request: NameRequest) => Promise<string | null>;
  // true when confirmed
  askConfirm: (request: ConfirmRequest) => Promise<boolean>;
  tell: (request: MessageRequest) => Promise<void>;
};

const DialogContext = createContext<DialogApi | null>(null);

export function useDialog(): DialogApi {
  const api = useContext(DialogContext);
  if (api == null) {
    throw new Error("useDialog is used outside DialogProvider");
  }
  return api;
}

// the problem with a name, if any; null when it can be used
export function nameProblem(name: string, taken: string[] = []) {
  const trimmed = name.trim();
  if (trimmed == "") {
    return "Enter a name.";
  }
  if (taken.some((t) => t.trim().toLowerCase() == trimmed.toLowerCase())) {
    return `A system named “${trimmed}” already exists.`;
  }
  return null;
}

// a path as the router and the address bar both give it (trailing slash)
function samePath(path: string) {
  return path.replace(/\/+$/, "") || "/";
}

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(
    null as {
      id: number;
      // the page that asked
      path: string;
      request: Request;
      resolve: (answer: Answer) => void;
    } | null,
  );
  const lastId = useRef(0);

  // closes the dialog with this id, if it is still open, as cancelled
  const close = useCallback((id: number, answer: Answer) => {
    setOpen((current) => {
      if (current?.id != id) {
        return current;
      }
      current.resolve(answer);
      return null;
    });
  }, []);

  const ask = useCallback(
    (request: Request) =>
      new Promise<Answer>((resolve) => {
        // each request has its own id, so a new one starts a fresh dialog
        const id = ++lastId.current;
        if (request.kind == "confirm" && request.signal != null) {
          if (request.signal.aborted) {
            resolve(null);
            return;
          }
          request.signal.addEventListener("abort", () => close(id, null));
        }
        // a second request replaces an open one, which counts as cancelled
        setOpen((previous) => {
          previous?.resolve(null);
          return { id, path: samePath(location.pathname), request, resolve };
        });
      }),
    [close],
  );

  // the provider outlives the pages: a dialog shows only on the page that
  // asked, so one left open by a page that is left (Back, a link) is gone;
  // its promise is settled as cancelled by the next request
  const pathname = usePathname();

  const [api] = useState<DialogApi>(() => ({
    askName: (r) => ask({ kind: "name", ...r }) as Promise<string | null>,
    askConfirm: (r) =>
      ask({ kind: "confirm", ...r }).then((answer) => answer === true),
    tell: (r) => ask({ kind: "message", ...r }).then(() => undefined),
  }));

  return (
    <DialogContext.Provider value={api}>
      {children}
      {open != null && open.path == samePath(pathname) ? (
        <Dialog
          key={open.id}
          request={open.request}
          onClose={(answer) => close(open.id, answer)}
        />
      ) : null}
    </DialogContext.Provider>
  );
}

function Dialog({
  request,
  onClose,
}: {
  request: Request;
  onClose: (answer: Answer) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(request.kind == "name" ? request.value : "");
  // a problem is shown once the student tries to confirm, then as they type
  const [tried, setTried] = useState(false);
  const problem =
    request.kind == "name" ? nameProblem(name, request.taken) : null;

  // showModal() gives the dialog its role, keeps focus inside it, closes it
  // with Escape and returns focus to the button that opened it
  useEffect(() => {
    const dialog = ref.current;
    if (dialog != null && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const titleId = "dialog-title";
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg border border-gray-300 bg-white p-0 text-slate-800 shadow-xl backdrop:bg-slate-900/30"
      onCancel={(e) => {
        // Escape: close as cancelled, through React, not the browser
        e.preventDefault();
        onClose(null);
      }}
      data-testid="dialog"
    >
      <form
        className="flex flex-col gap-3 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (request.kind == "name") {
            setTried(true);
            if (problem == null) {
              onClose(name.trim());
            }
          } else {
            onClose(true);
          }
        }}
      >
        <h2 id={titleId} className="section-title">
          {request.title}
        </h2>
        {request.kind == "name" ? (
          <>
            {request.details ? (
              <div className="text-sm text-gray-600">{request.details}</div>
            ) : null}
            <label className="flex flex-col gap-1 text-sm">
              Name
              <input
                className="rounded border border-gray-400 px-2 py-1 text-base"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                onFocus={(e) => e.target.select()}
                aria-invalid={tried && problem != null}
                aria-describedby={
                  tried && problem != null ? "dialog-problem" : undefined
                }
                data-testid="dialog-name"
              />
            </label>
            {tried && problem != null ? (
              <div
                id="dialog-problem"
                className="text-sm text-red-700"
                role="alert"
              >
                {problem}
              </div>
            ) : null}
          </>
        ) : (
          <div className="text-sm">{request.message}</div>
        )}
        {request.kind == "confirm" && request.items?.length ? (
          <ul className="max-h-40 list-disc overflow-y-auto pl-6 text-sm">
            {request.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        ) : null}
        <div className="flex justify-end gap-2 pt-1">
          {request.kind == "message" ? (
            <button className="btn btn-primary" type="submit" autoFocus>
              OK
            </button>
          ) : (
            <>
              <button
                className="btn"
                type="button"
                onClick={() => onClose(null)}
              >
                Cancel
              </button>
              <button
                className={`btn ${
                  request.kind == "confirm" && request.danger
                    ? "btn-danger"
                    : "btn-primary"
                }`}
                type="submit"
                data-testid="dialog-confirm"
              >
                {request.confirmLabel}
              </button>
            </>
          )}
        </div>
      </form>
    </dialog>
  );
}
