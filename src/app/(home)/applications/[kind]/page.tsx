import PageTemplate from "@/app/(home)/PageTemplate";
import Schema, { schemaLength } from "@/app/(home)/systems/[kind]/Schema";
import applications from "@/model/application";
import { SystemModel } from "@/model/system";
import Link from "next/link";
import React from "react";
import NewSystemButton from "./NewSystemButton";

export default async function Page({
  params,
}: {
  params: Promise<{ kind: string }>;
}) {
  const kind = (await params).kind;
  const model = applications.find((a) => a.name == kind);
  if (model == null) {
    throw new Error(`${kind} is not found`);
  }

  const length = Math.max(...model.systems.map(schemaLength));

  return (
    <PageTemplate
      title="Select topology for your system"
      text={model.systemHeader}
    >
      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
        {model.systems.map((m) => renderSystemModel(m, length))}
      </div>
    </PageTemplate>
  );
}

function renderSystemModel(
  model: SystemModel,
  length: number,
): React.ReactNode {
  return (
    <div
      key={model.kind}
      // the rows of the page's grid, so titles and texts of neighbours line up
      className="row-span-4 grid grid-rows-subgrid rounded border border-gray-200 bg-white p-2"
    >
      <Schema model={model} length={length} />
      <h2 className="section-title pt-2">{model.title}</h2>
      <div>{model.description}</div>
      <div className="m-3 flex flex-wrap justify-end gap-1 self-end whitespace-nowrap">
        <NewSystemButton kind={model.kind} />
        <Link className="btn" href="/docs/textbook/systems/">
          Help
        </Link>
      </div>
    </div>
  );
}

export function generateStaticParams(): { kind: string }[] {
  return applications.map((m) => {
    return { kind: m.name };
  });
}
