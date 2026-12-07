import { cn } from "@/lib/utils/cn";

/** A taped receipt slip for a few hard facts: the same object the homepage order prints. */
export function Slip({ rows, className }: { rows: [string, React.ReactNode][]; className?: string }) {
  return (
    <dl className={cn("relative w-full max-w-xs rotate-1 bg-white px-5 pb-4 pt-6 font-mono text-[0.8rem] text-ink shadow-card-hover lg:w-64", className)}>
      <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" aria-hidden />
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-3 border-b border-dashed border-ink/25 py-1.5 last:border-0">
          <dt className="text-ink-muted">{label}</dt>
          <dd className="text-base font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
