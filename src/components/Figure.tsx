/** The heading font draws "~" like a dot, so set it in the body font. */
export function Figure({ value }: { value: string }) {
  if (!value.startsWith("~")) return value;
  return (
    <>
      <span className="font-sans">~</span>
      {value.slice(1)}
    </>
  );
}
