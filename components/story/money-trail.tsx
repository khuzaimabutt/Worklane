import { Lock, User, Wrench } from "lucide-react";
import { money, usd, type Story } from "@/lib/story/order-story";

/** Where the money is right now: you, escrow, or the seller. The one thread through the whole order. */
export function MoneyTrail({ story }: { story: Story }) {
  const m = money(story.pkg ?? "standard");
  const at = story.phase === "released" ? 2 : story.phase === "held" || story.phase === "delivered" ? 1 : 0;
  const amount = at === 2 ? usd(m.sellerGets) : story.pkg ? usd(m.held) : "your money";
  const stops = [
    { label: "You", Icon: User },
    { label: "Escrow", Icon: Lock },
    { label: "Seller", Icon: Wrench },
  ];
  const left = ["16.66%", "50%", "83.33%"][at];

  return (
    <div role="img" aria-label={`The money is with: ${stops[at].label}`} className="relative w-full select-none pt-9">
      <span
        className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-[#B7860B] bg-[#F4C542] px-3 py-1 font-mono text-xs font-bold text-ink shadow-card-hover transition-[left] duration-1000 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
        style={{ left }}
      >
        {amount}
      </span>
      <div className="absolute left-[16.66%] right-[16.66%] top-[3.55rem] border-t-2 border-dashed border-ink/30" />
      <div className="absolute left-[16.66%] top-[3.55rem] h-0.5 bg-brand-primary transition-[width] duration-1000 motion-reduce:transition-none" style={{ width: `${at * 33.33}%` }} />
      <ul className="relative grid grid-cols-3">
        {stops.map(({ label, Icon }, i) => (
          <li key={label} className="flex flex-col items-center gap-1">
            <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors duration-500 ${i <= at ? "border-brand-primary bg-brand-primary text-white" : "border-ink/30 bg-canvas text-ink-muted"}`}>
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-xs font-semibold text-ink">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
