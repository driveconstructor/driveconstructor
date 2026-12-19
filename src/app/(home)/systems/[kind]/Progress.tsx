import {
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/solid";
import { useContext } from "react";
import { Step, systemProgress } from "./progress";
import { SystemContext } from "./System";

const statusText: Record<Step["status"], string> = {
  picked: "picked",
  choose: "choose one",
  waiting: "waiting",
  none: "no candidate",
};

const statusClass: Record<Step["status"], string> = {
  picked: "border-green-600 text-green-800",
  choose: "border-amber-500 bg-amber-50 text-amber-900",
  waiting: "border-gray-300 text-gray-500",
  none: "border-red-500 bg-red-50 text-red-800",
};

// What the student has picked so far and what is still missing, above the
// schema; each component links to its candidate list.
export default function Progress() {
  const { system } = useContext(SystemContext);
  const { steps, next } = systemProgress(system);
  if (steps.length == 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 pb-2 text-sm">
      {next == null ? (
        <div
          className="flex items-center gap-1 font-semibold text-green-800"
          data-testid="progress-done"
        >
          <CheckCircleIcon className="h-5" />
          Complete: you can save it and see the report
        </div>
      ) : (
        <div
          className="flex items-center gap-1 font-semibold text-amber-900"
          data-testid="progress-next"
        >
          <ExclamationCircleIcon className="h-5" />
          {next}
        </div>
      )}
      <ol className="flex flex-wrap gap-1" aria-label="Components">
        {steps.map((s) => (
          <li key={s.kind}>
            <a
              href={`#candidates-${s.kind}`}
              className={`block rounded-full border px-2 hover:underline ${statusClass[s.status]}`}
              data-testid={`progress.${s.kind}`}
            >
              {s.status == "picked" ? "✓ " : ""}
              {s.title}
              {/* on a phone the tick is enough, so the labels take fewer lines */}
              <span className={s.status == "picked" ? "max-sm:sr-only" : ""}>
                : {statusText[s.status]}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
