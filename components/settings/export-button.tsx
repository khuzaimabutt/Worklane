"use client";
import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

/** Downloads the signed-in person's own records. Database access rules keep it to theirs. */
export function ExportButton() {
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    const sb = createClient();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) {
      setBusy(false);
      return void toast.error("Sign in again to export.");
    }
    const [profile, orders, favorites] = await Promise.all([
      sb.from("users").select("full_name, username, email, bio, country, created_at").eq("id", user.id).single(),
      sb.from("orders").select("order_number, status, buyer_total_paid, created_at").or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`),
      sb.from("favorites").select("gig_id, created_at").eq("user_id", user.id),
    ]);
    const file = new Blob([JSON.stringify({ profile: profile.data, orders: orders.data, saved: favorites.data }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "worklane-data.json";
    link.click();
    URL.revokeObjectURL(link.href);
    setBusy(false);
  }

  return (
    <button type="button" onClick={download} disabled={busy} className="inline-flex h-10 items-center rounded-full border border-line-strong px-5 text-sm font-medium text-ink transition-colors hover:border-ink disabled:opacity-60">
      {busy ? "Preparing..." : "Export my data"}
    </button>
  );
}
