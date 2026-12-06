export type CardPackage = {
  type: string;
  name: string;
  price: number;
  delivery_days: number;
  revisions: number | null;
};

const ORDER: Record<string, number> = { basic: 0, standard: 1, premium: 2 };

/** Column list to select from gig_packages so cards can show a quick view. */
export const PACKAGE_COLUMNS = "gig_id, package_type, name, price, delivery_days, revisions";

/** Groups package rows by gig, cheapest tier first. */
export function groupPackages(rows: any[] | null | undefined): Map<string, CardPackage[]> {
  const map = new Map<string, CardPackage[]>();
  for (const r of rows ?? []) {
    const list = map.get(r.gig_id) ?? [];
    list.push({
      type: String(r.package_type ?? ""),
      name: String(r.name ?? r.package_type ?? "Package"),
      price: Number(r.price),
      delivery_days: Number(r.delivery_days),
      revisions: r.revisions == null ? null : Number(r.revisions),
    });
    map.set(r.gig_id, list);
  }
  Array.from(map.values()).forEach((list) =>
    list.sort((a, b) => (ORDER[a.type] ?? 9) - (ORDER[b.type] ?? 9) || a.price - b.price)
  );
  return map;
}

export function lowestPrice(pkgs: CardPackage[] | undefined): number {
  return pkgs && pkgs.length > 0 ? Math.min(...pkgs.map((p) => p.price)) : 0;
}
