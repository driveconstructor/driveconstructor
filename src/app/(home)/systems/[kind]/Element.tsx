import Image, { StaticImageData } from "next/image";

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
  return (
    <button
      onClick={onClick}
      aria-pressed={onClick ? Boolean(active) : undefined}
      className={`flex flex-col items-center ${
        active ? "border-blue-500 bg-slate-100" : ""
      } ${onClick ? "border hover:border-blue-400" : "cursor-default"}`}
      data-testid={onClick ? `${name}.<icon>` : undefined}
    >
      <Image
        src={icon.src}
        alt={label ?? "element"}
        width={width}
        height={height}
      />
      {label ? (
        <span
          className={`w-full text-xs leading-5 ${
            active ? "font-semibold text-blue-700" : "text-gray-500"
          }`}
        >
          {label}
        </span>
      ) : null}
    </button>
  );
}
