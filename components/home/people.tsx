import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { TopSeller } from "@/lib/home-data";

const TILT = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3"];

/** Sellers as taped polaroids. */
export function People({ sellers }: { sellers: TopSeller[] }) {
  if (sellers.length === 0) return null;
  return (
    <section className="paper py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="mb-10 font-heading text-4xl text-ink sm:text-6xl">
          People, <em className="italic">not listings.</em>
        </h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
          {sellers.map((s, i) => (
            <li key={s.username}>
              <Link
                href={`/seller/${s.username}`}
                className={`relative block bg-white p-3 pb-4 shadow-card-hover transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 ${TILT[i % 4]}`}
              >
                <span className="tape -top-3 left-1/2 -translate-x-1/2" aria-hidden />
                <span className="relative block aspect-square overflow-hidden bg-canvas">
                  {s.avatar_url ? (
                    <Image src={s.avatar_url} alt="" fill sizes="(min-width: 1024px) 280px, 45vw" className="object-cover object-top" />
                  ) : (
                    <span className="flex h-full items-center justify-center font-heading text-6xl text-ink-faint">{s.full_name.charAt(0)}</span>
                  )}
                </span>
                <span className="mt-3 block font-hand text-3xl leading-none text-ink">{s.full_name}</span>
                {s.tagline && <span className="mt-1 block text-xs text-ink-muted sm:text-sm">{s.tagline.split("|")[0].trim()}</span>}
                <span className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-ink">
                  <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
                  {Number(s.rating).toFixed(1)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
