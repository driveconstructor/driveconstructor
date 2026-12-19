import Image from "next/image";
import Link from "next/link";
import applications, { ApplicationModel } from "../../model/application";

export default function Applications() {
  return (
    <div className="grid gap-2 md:grid-cols-4">
      {Object.values(applications).map(renderApp)}
    </div>
  );
}

function renderApp(model: ApplicationModel) {
  return (
    <div
      key={model.name}
      className="rounded border border-gray-200 bg-white p-2"
    >
      {/* smaller on a phone, where the cards stack */}
      <Image
        className="mx-auto h-24 w-24 md:h-auto md:w-full md:max-w-[200px]"
        src={model.icon.src}
        alt={model.name}
        width={200}
        height={200}
      />
      <h2 className="section-title">{model.title}</h2>
      <div>{model.description}</div>
      <div className="m-3 flex justify-end space-x-1">
        <Link
          className="btn btn-primary"
          href={`/applications/${model.name}`}
          data-testid={model.name}
        >
          Select
        </Link>
        <Link className="btn" href={model.url}>
          Help
        </Link>
      </div>
    </div>
  );
}
