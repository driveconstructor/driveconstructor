import PageTemplate from "@/app/(home)/PageTemplate";
import Schema from "@/app/(home)/systems/[kind]/Schema";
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

  return (
    <PageTemplate
      title="Select topology for your system"
      text={model.systemHeader}
    >
      <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
        {model.systems.map(renderSystemModel)}
      </div>
    </PageTemplate>
  );
}

function renderSystemModel(model: SystemModel): React.ReactNode {
  return (
    <div
      key={model.kind}
      className="flex flex-col rounded border border-gray-200 bg-white p-2"
    >
      <Schema model={model} />
      <h2 className="section-title py-4">{model.title}</h2>
      <div className="grow"></div>
      <div className="justify-end">{model.description}</div>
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
