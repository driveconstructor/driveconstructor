"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// when this page was built (next.config.mjs), e.g. 2026-12-21T21:39:12.345Z
const BUILD = process.env.build_at;
// at most one check a minute
const INTERVAL = 60_000;

let checked = 0;

// The site build that a Reload, or Close, already answered: GitHub can serve
// the old page for up to 10 minutes after an update, so a reload may bring it
// back. The note then waits for the next update instead of coming back.
const ANSWERED = "dc-new-version-answered";

const answered = () => {
  try {
    return sessionStorage.getItem(ANSWERED);
  } catch {
    return null;
  }
};

const answer = (build: string) => {
  try {
    sessionStorage.setItem(ANSWERED, build);
  } catch {
    // storage blocked: the note may come back after a reload
  }
};

// the site's build when it is newer than this page's; null otherwise or when
// not checked
async function newerSiteBuild(): Promise<string | null> {
  if (BUILD == null || Date.now() - checked < INTERVAL) {
    return null;
  }
  checked = Date.now();
  try {
    const response = await fetch("/version.json", { cache: "no-store" });
    if (!response.ok) {
      return null;
    }
    const { build } = await response.json();
    // newer only: a cached, older version.json is no reason to reload
    return typeof build == "string" && build > BUILD && build != answered()
      ? build
      : null;
  } catch {
    // offline or blocked: try again at the next check
    return null;
  }
}

/**
 * Offers a reload when the site has a newer build than the open page: on
 * loading a page, on moving to another page and on coming back to the tab.
 * Never reloads by itself, so nothing the visitor is doing is interrupted.
 */
export default function NewVersionNote() {
  const [newer, setNewer] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const check = () =>
      newerSiteBuild().then((build) => {
        if (build != null) {
          setNewer(build);
        }
      });
    const onVisible = () => {
      if (document.visibilityState == "visible") {
        void check();
      }
    };
    void check();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [pathname]);

  if (newer == null) {
    return null;
  }
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-4 z-20 mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-lg print:hidden"
    >
      <span>A new version of DriveConstructor is available.</span>
      <button
        type="button"
        className="btn btn-sm btn-primary"
        onClick={() => {
          answer(newer);
          window.location.reload();
        }}
      >
        Reload
      </button>
      <button
        type="button"
        aria-label="Close"
        title="Close"
        className="-mr-2 rounded px-2 text-lg leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        onClick={() => {
          answer(newer);
          setNewer(null);
        }}
      >
        ×
      </button>
    </div>
  );
}
