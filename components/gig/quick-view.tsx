"use client";
import Link from "next/link";
import { ArrowRight, Clock, RotateCcw, Star } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { GigThumb } from "./gig-thumb";
import { formatMoney } from "@/lib/utils/format";
import type { GigCardData } from "./gig-card";

const TIER_TONE = ["bg-white text-ink border border-line-strong", "bg-brand-primary text-white", "bg-ink text-white"];

/** Side panel with the package prices, so a buyer can compare before opening the full page. */
export function QuickView({ gig, open, onOpenChange }: { gig: GigCardData; open: boolean; onOpenChange: (v: boolean) => void }) {
  const pkgs = gig.packages ?? [];
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0 sm:max-w-md w-full">
        <div className="relative aspect-[16/9] bg-canvas overflow-hidden">
          <GigThumb src={gig.thumbnail_url} title={gig.title} className="object-cover" sizes="448px" />
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-brand-primary mb-2">Quick view</p>
          <DialogPrimitive.Title className="font-heading text-xl text-ink leading-snug text-balance">{gig.title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">Package prices and delivery times for this service.</DialogPrimitive.Description>
          <p className="mt-2 text-sm text-ink-muted flex items-center gap-2 flex-wrap">
            <span>{gig.seller.full_name}</span>
            {gig.total_reviews > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-ink text-ink" aria-hidden />
                <span className="font-semibold text-ink tabular-nums">{gig.average_rating.toFixed(1)}</span>
                <span className="text-ink-subtle tabular-nums">({gig.total_reviews})</span>
              </span>
            ) : (
              <span className="text-2xs font-semibold uppercase tracking-wider text-brand-primary">New</span>
            )}
          </p>

          <ul className="mt-5 space-y-3">
            {pkgs.length === 0 && <li className="text-sm text-ink-subtle">Package details are on the service page.</li>}
            {pkgs.map((p, i) => (
              <li key={p.type + i} className={`rounded-2xl p-4 flex items-center justify-between gap-4 ${TIER_TONE[Math.min(i, 2)]}`}>
                <div className="min-w-0">
                  <p className="text-sm font-semibold capitalize truncate">{p.name}</p>
                  <p className="mt-1 text-xs opacity-85 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" aria-hidden />{p.delivery_days} {p.delivery_days === 1 ? "day" : "days"}</span>
                    {p.revisions != null && (
                      <span className="inline-flex items-center gap-1"><RotateCcw className="w-3 h-3" aria-hidden />{p.revisions} {p.revisions === 1 ? "revision" : "revisions"}</span>
                    )}
                  </p>
                </div>
                <p className="font-display text-3xl tabular-nums leading-none shrink-0">{formatMoney(p.price)}</p>
              </li>
            ))}
          </ul>

          <Link href={`/gig/${gig.slug}`} className="btn-primary w-full mt-6 !h-12">
            View full service <ArrowRight className="w-4 h-4" aria-hidden />
          </Link>
          <p className="mt-3 text-xs text-ink-subtle text-center">Demo marketplace: sample prices, test payments only.</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
