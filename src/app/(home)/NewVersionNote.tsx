"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// when this page was built (next.config.mjs), e.g. 2026-12-21T21:39:12.345Z
const BUILD = process.env.build_at;
// at most one check a minute
const INTERVAL = 60_000;

let checked = 0;

// whether the site has a newer build than this page; null when not checked
async function siteIsNewer(): Promise<boolean | null> {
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
    return typeof build == "string" && build > BUILD;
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
  const [newer, setNewer] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const check = () =>
      siteIsNewer().then((isNewer) => {
        if (isNewer) {
          setNewer(true);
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

  if (!newer) {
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
        onClick={() => window.location.reload()}
      >
        Reload
      </button>
    </div>
  );
}
