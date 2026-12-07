"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, FileText, Lock, RotateCcw, Star } from "lucide-react";
import { PACKAGES, money, usd, type Action, type PackageKey, type Story } from "@/lib/story/order-story";
import { HoldButton } from "./hold-button";

export type StepNo = 1 | 2 | 3 | 4 | 5;
type Props = { step: StepNo; story: Story; dispatch: (a: Action) => void };

const Note = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <p className={`font-hand text-2xl leading-none text-brand-accent ${className}`}>{children}</p>
);

const Window = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="w-full max-w-md overflow-hidden rounded-2xl border border-line-strong bg-white shadow-card-hover">
    <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
      <span className="h-2.5 w-2.5 rounded-full bg-line-strong" aria-hidden />
      <span className="h-2.5 w-2.5 rounded-full bg-line-strong" aria-hidden />
      <span className="h-2.5 w-2.5 rounded-full bg-line-strong" aria-hidden />
      <span className="ml-2 truncate text-xs text-ink-muted">{title}</span>
    </div>
    <div className="p-4 sm:p-5">{children}</div>
  </div>
);

function Brief() {
  return (
    <div className="relative w-full max-w-sm pt-32">
      <div className="absolute top-0 right-2 w-56 sm:right-[-1.5rem] rotate-6 bg-white p-2 shadow-card-hover" aria-hidden>
        <span className="tape -top-3 right-8 rotate-3" />
        <Image src="/home/cat-web.webp" alt="" width={1100} height={733} sizes="210px" loading="eager" className="aspect-[4/3] w-full object-cover" />
      </div>
      <div className="relative -rotate-2 bg-white p-6 text-ink shadow-card-hover">
        <span className="tape -top-3 left-8 -rotate-6" aria-hidden />
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-ink-muted">Project brief</p>
        <p className="mt-2 font-heading text-4xl leading-none">Business website</p>
        <dl className="mt-5 divide-y divide-line text-sm">
          {[
            ["Pages", "Home, services, about, pricing, contact"],
            ["Features", "Contact form, mobile friendly"],
            ["Deadline", "Within two weeks"],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3">
              <dt className="text-ink-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Note className="mt-4 rotate-2 text-right">agreed before anyone starts</Note>
    </div>
  );
}

function Match({ story, dispatch }: Omit<Props, "step">) {
  const locked = story.phase !== "choosing" && story.phase !== "offered";
  return (
    <div className="w-full max-w-md">
      <Window title="I will build your business website">
        <div role="group" aria-label="Packages" className="grid gap-2">
          {(Object.keys(PACKAGES) as PackageKey[]).map((key) => {
            const p = PACKAGES[key];
            const on = story.pkg === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                disabled={locked}
                onClick={() => dispatch({ type: "choose", pkg: key })}
                className={`flex min-h-[3.5rem] items-center justify-between gap-3 rounded-xl border-2 px-4 py-2 text-left transition ${
                  on ? "border-brand-primary bg-brand-primary-50" : "border-line hover:border-ink/40"
                } disabled:cursor-default`}
              >
                <span>
                  <span className="block font-semibold text-ink">{p.label}</span>
                  <span className="block text-xs text-ink-muted">
                    {p.pages}, ready in {p.days} days
                  </span>
                </span>
                <span className="font-mono text-lg tabular-nums text-ink">${p.price}</span>
              </button>
            );
          })}
        </div>
      </Window>
      <Note className="mt-3 -rotate-2 text-right">price fixed up front</Note>
    </div>
  );
}

function Deal({ story, dispatch }: Omit<Props, "step">) {
  const reduced = useReducedMotion();
  const pkg = story.pkg ?? "standard";
  const p = PACKAGES[pkg];
  const held = story.phase !== "choosing" && story.phase !== "offered";
  return (
    <div className="w-full max-w-md">
      <Window title="Chat with the seller">
        <p className="mb-3 w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-canvas px-4 py-2.5 text-sm text-ink">
          Thanks for the brief. Here is my offer.
        </p>
        <div className="rounded-2xl border-2 border-line-strong p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Custom offer</p>
          <p className="mt-1 text-ink">
            {p.label} website, {p.pages}, {p.days} days
          </p>
          <p className="font-mono text-2xl text-ink">{usd(p.price)}</p>
          {held ? (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand-primary-50 px-4 py-2 text-sm font-semibold text-brand-primary">
              <Check className="h-4 w-4" aria-hidden /> Offer accepted
            </p>
          ) : (
            <button
              type="button"
              disabled={story.phase !== "offered"}
              onClick={() => dispatch({ type: "accept" })}
              className="mt-3 h-12 w-full rounded-full bg-brand-primary font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50"
            >
              Accept offer
            </button>
          )}
        </div>
      </Window>
      <div className="relative mt-5 flex h-24 items-end justify-center gap-4">
        {held &&
          !reduced &&
          [0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              aria-hidden
              initial={{ y: -150, x: (i - 2) * 34, opacity: 0 }}
              animate={{ y: -18, x: 0, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.9, delay: i * 0.12 }}
              className="absolute bottom-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#B7860B] bg-[#F4C542] font-mono text-xs font-bold text-ink"
            >
              $
            </motion.span>
          ))}
        <span className={`flex h-16 w-24 items-center justify-center rounded-xl border-2 transition-colors ${held ? "border-brand-primary bg-brand-primary text-white" : "border-dashed border-ink/40 text-ink-muted"}`}>
          <Lock className="h-7 w-7" aria-hidden />
        </span>
        <Note className="-rotate-3 self-center">{held ? "held in escrow" : "escrow"}</Note>
      </div>
    </div>
  );
}

/** A preview of the delivered work. Drawn in code so it stays sharp and weighs nothing. */
function SitePreview() {
  return (
    <div aria-hidden className="overflow-hidden rounded-xl border border-line bg-canvas-subtle">
      <div className="flex items-center justify-between px-3 py-2">
        <span className="text-xs font-semibold text-ink">Your Company</span>
        <span className="text-[0.65rem] text-ink-muted">Services&ensp;Pricing&ensp;Contact</span>
      </div>
      <div className="bg-brand-primary px-3 py-5 text-white">
        <p className="font-heading text-2xl leading-none">A clear headline for your business.</p>
        <span className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-[0.65rem] font-semibold text-ink">Get in touch</span>
      </div>
      <div className="grid grid-cols-3 gap-2 p-2">
        {["Services", "Pricing", "Contact"].map((n) => (
          <div key={n} className="rounded-lg bg-white p-2">
            <span className="mb-1 block h-1.5 w-8 rounded bg-brand-primary-100" />
            <span className="mb-1 block h-1.5 w-12 rounded bg-line" />
            <span className="text-[0.65rem] text-ink">{n}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Work({ story }: { story: Story }) {
  const reduced = useReducedMotion();
  const days = PACKAGES[story.pkg ?? "standard"].days;
  const done = Math.max(1, days - 2);
  const delivered = story.phase === "delivered" || story.phase === "released";
  return (
    <div className="w-full max-w-md">
      <Window title="Order tracker">
        <div className="mb-1 flex justify-between text-xs text-ink-muted">
          <span>{delivered ? "Delivered early" : "Waiting for payment"}</span>
          <span className="font-mono">
            day {delivered ? done : 0} of {days}
          </span>
        </div>
        <div className="mb-4 h-2.5 overflow-hidden rounded-full bg-canvas">
          <motion.div
            className="h-full rounded-full bg-brand-primary"
            initial={false}
            animate={{ width: delivered ? `${(done / days) * 100}%` : "4%" }}
            transition={{ duration: reduced ? 0 : 1.4, ease: "easeOut" }}
          />
        </div>
        <SitePreview />
      </Window>
      {delivered && (
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.2 }}
          className="ml-auto mt-3 w-fit rounded-2xl rounded-br-sm bg-ink px-4 py-2.5 text-sm text-white shadow-card-hover"
        >
          The first draft is ready for your review.
        </motion.p>
      )}
    </div>
  );
}

function Handover({ story, dispatch }: Omit<Props, "step">) {
  const reduced = useReducedMotion();
  const released = story.phase === "released";
  return (
    <div className="flex w-full max-w-md flex-col items-center">
      <div className="relative w-full max-w-xs">
        <div className="rounded-2xl border border-line-strong bg-white p-5 pb-8 text-ink shadow-card-hover">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-ink-muted">Delivery</p>
          <ul className="mt-3 space-y-2">
            {["Website, 5 pages", "Source files", "Handover notes"].map((f) => (
              <li key={f} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-sm">
                <FileText className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden />
                <span className="flex-1">{f}</span>
                <Check className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden />
              </li>
            ))}
          </ul>
        </div>
        {released &&
          !reduced &&
          Array.from({ length: 14 }, (_, i) => (
            <motion.span
              key={i}
              aria-hidden
              initial={{ x: (i - 7) * 34, y: 380, opacity: 0, rotate: 0 }}
              animate={{ x: ((i % 5) - 2) * 14, y: 100, opacity: [0, 1, 1, 0], rotate: 360 }}
              transition={{ duration: 1.1, delay: i * 0.06, ease: "easeIn" }}
              className="absolute left-1/2 top-0 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#B7860B] bg-[#F4C542] font-mono text-sm font-bold text-ink"
            >
              $
            </motion.span>
          ))}
        {released && (
          <motion.div
            initial={reduced ? false : { scale: 2.4, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 1, rotate: -12 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="absolute -top-4 right-0 z-10 rounded-lg sm:-left-10 sm:right-auto sm:-top-6 border-4 border-brand-accent bg-white/90 px-3 py-2 text-center text-brand-accent"
          >
            <span className="flex gap-0.5" aria-label="5 star review">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-5 w-5 fill-current" aria-hidden />
              ))}
            </span>
            <span className="block font-hand text-xl leading-5">approved</span>
          </motion.div>
        )}
      </div>
      <div className="-mt-5 relative z-10 flex flex-col items-center gap-2">
        {released ? (
          <>
            <p className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow">
              Seller received {usd(money(story.pkg ?? "standard").sellerGets)}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/search" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white">
                Browse real services <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <button type="button" onClick={() => dispatch({ type: "reset" })} className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold underline underline-offset-4">
                <RotateCcw className="h-4 w-4" aria-hidden /> Replay
              </button>
            </div>
          </>
        ) : story.phase === "delivered" ? (
          <>
            <HoldButton label="Hold to release payment" onDone={() => dispatch({ type: "release" })} />
            <Note className="rotate-1">press and keep holding</Note>
          </>
        ) : (
          <p className="rounded-full bg-white px-4 py-2 text-sm text-ink-muted shadow">Nothing to release yet</p>
        )}
      </div>
    </div>
  );
}

export function Stage({ step, story, dispatch }: Props) {
  if (step === 1) return <Brief />;
  if (step === 2) return <Match story={story} dispatch={dispatch} />;
  if (step === 3) return <Deal story={story} dispatch={dispatch} />;
  if (step === 4) return <Work story={story} />;
  return <Handover story={story} dispatch={dispatch} />;
}
