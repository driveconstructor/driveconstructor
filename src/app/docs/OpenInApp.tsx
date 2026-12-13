import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

type Value = [element: string, param: string, value: string | number];

// A link from an exercise to the design page with the given parameters filled
// in, in the format of the app's "Copy permanent link". Only values the
// exercise states belong here; the choices the student has to make do not.
// A value from a list must equal one of its options exactly, or the app falls
// back to the first option: starting torque is written as 16 * 0.1, not 1.6.
export function OpenInApp({
  kind,
  values = [],
  children = "Open in DriveConstructor",
}: {
  kind: string;
  values?: Value[];
  children?: React.ReactNode;
}) {
  const href = `/systems/${kind}/?values=${encodeURIComponent(
    JSON.stringify(values),
  )}`;
  return (
    <Link
      href={href}
      className="not-prose my-2 mr-2 inline-flex items-center gap-1 rounded-lg border border-blue-500 px-3 py-1 text-sm font-medium text-blue-700 no-underline hover:bg-blue-50"
      data-testid={`open-in-app.${kind}`}
    >
      {children}
      <ArrowTopRightOnSquareIcon className="h-4" />
    </Link>
  );
}
