"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Share2 } from "lucide-react";
import { toast } from "sonner";

const BUTTON =
  "flex-1 inline-flex items-center justify-center gap-2 h-11 bg-white border border-line-strong rounded-full text-sm font-medium text-ink-muted hover:border-ink hover:text-ink transition-colors disabled:opacity-60";

export function SaveShare({ gigId, title }: { gigId: string; title: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/favorites")
      .then((r) => (r.ok ? r.json() : { favorites: [] }))
      .then((d) => setSaved((d.favorites ?? []).some((f: { gig_id: string }) => f.gig_id === gigId)))
      .catch(() => {});
  }, [gigId]);

  async function save() {
    setBusy(true);
    const res = await fetch("/api/favorites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gig_id: gigId }) }).catch(() => null);
    setBusy(false);
    if (res?.status === 401) {
      toast.info("Sign in to save services", { action: { label: "Sign in", onClick: () => router.push(`/login?redirect=${encodeURIComponent(location.pathname)}`) } });
      return;
    }
    if (!res?.ok) return void toast.error("Couldn't save that. Try again.");
    const { favorited } = await res.json();
    setSaved(favorited);
    toast.success(favorited ? "Saved" : "Removed from saved");
  }

  async function share() {
    const url = location.href;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* the share sheet was closed */
    }
  }

  return (
    <div className="flex gap-2">
      <button type="button" onClick={save} disabled={busy} aria-pressed={saved} className={BUTTON}>
        <Heart className={`w-4 h-4 ${saved ? "fill-brand-accent text-brand-accent" : ""}`} /> {saved ? "Saved" : "Save"}
      </button>
      <button type="button" onClick={share} className={BUTTON}>
        <Share2 className="w-4 h-4" /> Share
      </button>
    </div>
  );
}
