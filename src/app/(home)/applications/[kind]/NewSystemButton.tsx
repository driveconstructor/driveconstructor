"use client";
import { createSystem, getDraft } from "@/model/store";
import { SystemKind, getModel } from "@/model/system";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function NewSystemButton({ kind }: { kind: SystemKind }) {
  const router = useRouter();
  // "New System" replaces the unsaved draft of this topology, so the draft
  // is offered first; localStorage is read after hydration
  const [draftTime, setDraftTime] = useState(null as number | null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftTime(getDraft(kind)?.timeUpdated ?? null);
  }, [kind]);

  return (
    <>
      {draftTime != null ? (
        // a line of its own above the buttons, so they keep fitting the card
        <Link
          className="basis-full text-right text-sm text-blue-700 underline"
          href={`/systems/${kind}?id=draft_${kind}`}
          title={`Unsaved draft, changed ${new Date(draftTime).toLocaleString()}`}
          data-testid={`${kind}.<continue>`}
        >
          Continue your unsaved draft
        </Link>
      ) : null}
      <button
        className="btn btn-primary"
        data-testid={kind}
        onClick={() => {
          if (
            draftTime != null &&
            !confirm(
              "Start a new system? Your unsaved draft of this topology will be replaced.",
            )
          ) {
            return;
          }
          const model = getModel(kind);
          const result = createSystem(model);
          router.push(`/systems/${kind}?id=${result.id}`);
        }}
      >
        New System
      </button>
    </>
  );
}
