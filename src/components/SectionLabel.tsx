export function SectionLabel({ number, label }: { number: string; label: string }) {
  return (
    <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
      <span className="text-accent">{number}</span> / {label}
    </p>
  );
}
