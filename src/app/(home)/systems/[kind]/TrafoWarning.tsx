import { System } from "@/model/system";
import { trafoMismatch } from "@/model/trafo-match";
import { ExclamationTriangleIcon } from "@heroicons/react/24/solid";

// shown under the schema, where the lines of the two pictures do not meet
export default function TrafoWarning({ system }: { system: System }) {
  const mismatch = trafoMismatch(system);
  return (
    <div role="status">
      {mismatch ? (
        <div
          className="my-2 flex gap-2 rounded border border-amber-500 bg-amber-50 p-2 text-sm text-amber-900"
          data-testid="trafo-mismatch"
        >
          <ExclamationTriangleIcon className="h-5 flex-none" aria-hidden />
          <div>{mismatch}</div>
        </div>
      ) : null}
    </div>
  );
}
