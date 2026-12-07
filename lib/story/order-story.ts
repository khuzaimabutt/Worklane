// The demo order a visitor plays through on the homepage. No real money.
export type PackageKey = "basic" | "standard" | "premium";
export type Phase = "choosing" | "offered" | "held" | "delivered" | "released";
export type Story = { phase: Phase; pkg: PackageKey | null };
export type Action =
  | { type: "choose"; pkg: PackageKey }
  | { type: "accept" }
  | { type: "deliver" }
  | { type: "release" }
  | { type: "reset" };

export const PACKAGES: Record<PackageKey, { label: string; price: number; days: number; pages: string }> = {
  basic: { label: "Basic", price: 120, days: 5, pages: "1 page" },
  standard: { label: "Standard", price: 200, days: 7, pages: "5 pages" },
  premium: { label: "Premium", price: 380, days: 12, pages: "10 pages" },
};

const BUYER_FEE = 0.055;
const COMMISSION = 0.2;

export const initialStory: Story = { phase: "choosing", pkg: null };

export function reduce(s: Story, a: Action): Story {
  switch (a.type) {
    case "choose":
      return s.phase === "choosing" || s.phase === "offered" ? { phase: "offered", pkg: a.pkg } : s;
    case "accept":
      return s.phase === "offered" ? { ...s, phase: "held" } : s;
    case "deliver":
      return s.phase === "held" ? { ...s, phase: "delivered" } : s;
    case "release":
      return s.phase === "delivered" ? { ...s, phase: "released" } : s;
    case "reset":
      return initialStory;
  }
}

const cents = (n: number) => Math.round(n * 100) / 100;

export function money(pkg: PackageKey) {
  const { price } = PACKAGES[pkg];
  const buyerFee = cents(price * BUYER_FEE);
  const commission = cents(price * COMMISSION);
  return { price, buyerFee, held: cents(price + buyerFee), commission, sellerGets: cents(price - commission) };
}

export const usd = (n: number) => `$${n.toFixed(2)}`;

export type ReceiptLine = { label: string; value: string; strong?: boolean };

export function receiptLines(s: Story): ReceiptLine[] {
  if (!s.pkg) return [];
  const p = PACKAGES[s.pkg];
  const m = money(s.pkg);
  const out: ReceiptLine[] = [
    { label: `${p.label} website, ${p.pages}`, value: usd(m.price) },
    { label: "Delivery", value: `${p.days} days` },
    { label: "Service fee 5.5%", value: usd(m.buyerFee) },
  ];
  if (s.phase !== "offered") out.push({ label: "Held in escrow", value: usd(m.held), strong: true });
  if (s.phase === "released") {
    out.push({ label: "Seller commission 20%", value: `-${usd(m.commission)}` });
    out.push({ label: "Released to seller", value: usd(m.sellerGets), strong: true });
  }
  return out;
}
