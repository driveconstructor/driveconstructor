export default function PageTemplate({
  title,
  text,
  children,
}: {
  title?: React.ReactNode;
  text?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      {title ? <h1 className="page-title pt-4 pb-2">{title}</h1> : null}
      {text ? <div className="pb-4">{text}</div> : null}
      {children}
    </div>
  );
}
