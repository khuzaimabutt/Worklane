"use client";
import { motion, useReducedMotion } from "framer-motion";
import { receiptLines, type Story } from "@/lib/story/order-story";

export function Receipt({ story, live = true }: { story: Story; live?: boolean }) {
  const reduced = useReducedMotion();
  const lines = receiptLines(story);
  return (
    <div className="relative w-full max-w-[19rem] -rotate-1 bg-white px-5 pb-6 pt-7 font-mono text-[0.78rem] leading-relaxed text-ink shadow-card-hover">
      <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-2" aria-hidden />
      {story.phase === "released" && (
        <motion.span
          aria-hidden
          initial={reduced ? false : { scale: 3, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.85 }}
          transition={{ type: "spring", stiffness: 300, damping: 18, delay: reduced ? 0 : 0.5 }}
          className="pointer-events-none absolute right-3 top-2 -rotate-12 rounded border-[3px] border-brand-primary px-2 text-lg font-bold tracking-widest text-brand-primary"
        >
          PAID
        </motion.span>
      )}
      <p className="text-center text-sm font-bold uppercase tracking-[0.2em]">Worklane</p>
      <p className="mb-3 border-b border-dashed border-ink/30 pb-2 text-center text-ink-muted">Order for Sana&apos;s Bakery</p>
      <ul data-receipt aria-live={live ? "polite" : "off"} className="min-h-[9.5rem]">
        {lines.length === 0 && <li className="text-ink-muted">Pick a package to start.</li>}
        {lines.map((l) => (
          <motion.li
            key={l.label}
            initial={reduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex justify-between gap-3 ${l.strong ? "mt-1 border-t border-dashed border-ink/30 pt-1 font-bold" : ""}`}
          >
            <span>{l.label}</span> <span className="shrink-0 tabular-nums">{l.value}</span>
          </motion.li>
        ))}
      </ul>
      <p className="mt-3 border-t border-dashed border-ink/30 pt-2 text-center text-[0.7rem] text-ink-muted">
        Demo money. Nothing is charged.
      </p>
    </div>
  );
}
