/** What a buyer may order. Prices and titles always come from the database rows, never from the request. */
type Gig = { id: string; seller_id: string; status: string };
type Pkg = { id: string; gig_id: string };
type Extra = { id: string; gig_id: string; title: string; price: number | string; is_active: boolean | null };

export type Selection =
  | { ok: true; extras: { id: string; title: string; price: number }[]; extrasTotal: number }
  | { ok: false; error: string };

export function checkSelection({ gig, pkg, extras, buyerId, requested }: {
  gig: Gig;
  pkg: Pkg;
  extras: Extra[];
  buyerId: string;
  requested: unknown;
}): Selection {
  const refuse = (error: string): Selection => ({ ok: false, error });
  if (pkg.gig_id !== gig.id) return refuse("That package does not belong to this service.");
  if (gig.status !== "active") return refuse("This service is not taking orders right now.");
  if (gig.seller_id === buyerId) return refuse("You cannot order your own service.");

  const list = requested ?? [];
  if (!Array.isArray(list)) return refuse("Invalid extras.");
  const chosen = new Map<string, { id: string; title: string; price: number }>();
  for (const item of list) {
    const row = extras.find((e) => e.id === item?.id);
    if (!row || row.gig_id !== gig.id || row.is_active === false) return refuse("One of the extras is no longer available.");
    chosen.set(row.id, { id: row.id, title: row.title, price: Number(row.price) });
  }
  const picked = Array.from(chosen.values());
  return { ok: true, extras: picked, extrasTotal: Math.round(picked.reduce((s, e) => s + e.price, 0) * 100) / 100 };
}
