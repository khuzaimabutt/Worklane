"use client";
import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { formatMoney } from "@/lib/utils/format";
import type { OrderPricing } from "@/lib/utils/fee-calculator";

const STEPS = [
  { title: "Review the order", action: "Place demo order" },
  { title: "Send requirements", action: "Simulate sending requirements" },
  { title: "Seller delivers", action: "Simulate a delivery" },
  { title: "Approve the work", action: "Simulate approval" },
];

export function DemoOrder({
  gigTitle,
  gigSlug,
  packageName,
  deliveryDays,
  pricing,
}: {
  gigTitle: string;
  gigSlug: string;
  packageName: string;
  deliveryDays: number;
  pricing: OrderPricing;
}) {
  const [step, setStep] = useState(0);
  const done = step >= STEPS.length;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-line rounded-2xl p-5 text-sm space-y-1.5">
        <p className="font-heading text-base text-ink">{gigTitle}</p>
        <p className="text-xs text-ink-subtle pb-2">{packageName} package, {deliveryDays} days delivery</p>
        <Line label="Package" value={pricing.gigBasePrice} />
        <Line label="Service fee" value={pricing.buyerServiceFee} />
        {pricing.buyerSmallOrderFee > 0 && <Line label="Small order fee" value={pricing.buyerSmallOrderFee} />}
        <div className="flex justify-between font-semibold text-ink text-base border-t border-line pt-2">
          <span>Total (not charged)</span>
          <span className="tabular-nums">{formatMoney(pricing.buyerTotalPaid)}</span>
        </div>
      </div>

      <ol className="bg-white border border-line rounded-2xl p-5 space-y-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className={cn("flex items-center gap-3 text-sm", i > step ? "text-ink-faint" : "text-ink")}>
            <span className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
              i < step ? "bg-brand-primary text-white" : "bg-canvas-subtle border border-line"
            )}>
              {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </span>
            {s.title}
          </li>
        ))}
      </ol>

      <p aria-live="polite" className="text-sm text-ink-muted">
        {done ? "Demo finished. Nothing was saved or charged." : ""}
      </p>
      <Button size="lg" className="w-full" onClick={() => setStep(done ? 0 : step + 1)}>
        {done ? "Start again" : STEPS[step].action}
      </Button>
      <Link href={`/gig/${gigSlug}`} className="block text-center text-sm font-medium text-brand-primary-dark hover:underline">
        Back to the service
      </Link>
    </div>
  );
}

function Line({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between text-ink-muted">
      <span>{label}</span>
      <span className="tabular-nums">{formatMoney(value)}</span>
    </div>
  );
}
