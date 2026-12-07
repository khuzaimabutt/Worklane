import Link from "next/link";
import { ArrowDown, Check, Lock } from "lucide-react";

/** The first screen shows what an order looks like and offers to walk through one. */
export function Invite() {
  return (
    <div className="relative mx-auto w-[16rem] rise rise-2 xl:w-[19rem]">
      <div className="relative rotate-2 bg-white p-5 text-ink shadow-2xl">
        <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" aria-hidden />
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-ink-muted">Sample order</p>
        <p className="mt-2 font-heading text-3xl leading-none">Business website</p>
        <ul className="mt-4 space-y-2 text-sm">
          {["5 pages with a contact form", "Delivered in 7 days", "2 rounds of revisions"].map((t) => (
            <li key={t} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden /> {t}
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-baseline justify-between border-t border-dashed border-ink/30 pt-3 font-mono">
          <span className="text-xs text-ink-muted">Fixed price</span>
          <span className="text-2xl">$200</span>
        </p>
        <p className="mt-2 flex items-center gap-2 text-xs text-ink-muted">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Held in escrow until you approve
        </p>
        <Link href="#make-an-order" className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full bg-brand-accent text-sm font-semibold text-white hover:bg-brand-accent-dark">
          Walk through this order <ArrowDown className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
