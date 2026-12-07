"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const MINIMUM = 20;

export function WithdrawButton({ available, bankConnected }: { available: number; bankConnected: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const ready = bankConnected && available >= MINIMUM;

  async function withdraw() {
    setBusy(true);
    const res = await fetch("/api/payments/withdraw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: available }),
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return void toast.error((await res?.json().catch(() => null))?.error ?? "Withdrawal failed. Try again.");
    toast.success("Withdrawal requested. This is a demo, so no money moves.");
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={withdraw}
        disabled={!ready || busy}
        className="inline-flex h-10 items-center rounded-full bg-brand-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "Requesting..." : "Request withdrawal"}
      </button>
      {!ready && <p className="text-xs text-ink-subtle">{bankConnected ? `Needs $${MINIMUM} of cleared funds.` : "Connect a bank first."}</p>}
    </div>
  );
}
