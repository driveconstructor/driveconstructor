import Image, { StaticImageData } from "next/image";

// One picture of the schema. Its lines go on in the next picture, so the
// pictures must touch and have the same scale: the frame is a ring, which takes
// no room, and on a narrow screen all pictures shrink by the same factor,
// whatever the length of their labels.
export default function Element({
  name,
  label,
  icon,
  width,
  height,
  active,
  onClick,
}: {
  name?: string;
  label?: string;
  icon: StaticImageData;
  width: number;
  height: number;
  active?: boolean;
  onClick?: () => void;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      aria-pressed={onClick ? Boolean(active) : undefined}
      className={`flex min-w-0 flex-col items-center ${
        active ? "bg-slate-100" : ""
      } ${
        onClick
          ? `ring-1 ring-inset hover:ring-blue-400 ${active ? "ring-blue-500" : "ring-gray-200"}`
          : "cursor-default"
      }`}
      style={{ flex: `0 1 ${width}px` }}
      data-testid={onClick ? `${name}.<icon>` : undefined}
    >
      <Image
        className="h-auto w-full"
        src={icon.src}
        alt={label ?? "element"}
        width={width}
        height={height}
      />
      {label ? (
        <span
          className={`text-xs leading-5 whitespace-nowrap @max-[512px]:text-[10px] ${
            active ? "font-semibold text-blue-700" : "text-gray-500"
          }`}
        >
          {label}
        </span>
      ) : null}
    </Tag>
  );
}
