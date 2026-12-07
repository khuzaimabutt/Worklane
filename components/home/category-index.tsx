"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CategoryCardData } from "./category-card";

const PHOTOS: Record<string, string> = {
  "web-development": "/home/cat-web.webp",
  "mobile-development": "/home/cat-mobile.webp",
  "design-creative": "/home/cat-design.webp",
  "ai-automation": "/home/cat-ai.webp",
};
const TILT = ["rotate-2", "-rotate-2", "rotate-3", "-rotate-1"];

/** An editorial index instead of a tile grid: big names, and the photo follows what you point at. */
export function CategoryIndex({ categories }: { categories: CategoryCardData[] }) {
  const [active, setActive] = useState(0);
  const photoOf = (c: CategoryCardData) => PHOTOS[c.slug] ?? c.thumbs[0];

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-14">
      <ul className="border-t border-ink/25">
        {categories.map((c, i) => (
          <li key={c.id} className="border-b border-ink/25">
            <Link
              href={`/category/${c.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group flex items-center gap-4 py-5 sm:py-7"
            >
              <span className="hidden w-8 shrink-0 font-mono text-xs text-ink-muted sm:block">0{i + 1}</span>
              {photoOf(c) && (
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg lg:hidden">
                  <Image src={photoOf(c)!} alt="" fill sizes="64px" className="object-cover" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className={`block font-heading text-3xl leading-none transition-all duration-300 sm:text-5xl xl:text-6xl motion-reduce:transition-none ${active === i ? "lg:translate-x-3 lg:italic lg:text-brand-primary" : "text-ink"}`}>
                  {c.name}
                </span>
                <span className="mt-1.5 block font-mono text-xs text-ink-muted">
                  {c.count === 1 ? "1 service" : `${c.count} services`}
                  {c.minPrice != null && `, from $${Math.round(c.minPrice)}`}
                </span>
              </span>
              <ArrowUpRight className="h-6 w-6 shrink-0 text-ink transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <div className="relative hidden h-[30rem] lg:block" aria-hidden>
        {categories.map((c, i) => {
          const src = photoOf(c);
          if (!src) return null;
          return (
            <div
              key={c.id}
              className={`absolute inset-0 bg-white p-3 pb-14 shadow-card-hover transition-all duration-500 motion-reduce:transition-none ${TILT[i % 4]} ${active === i ? "z-10 scale-100 opacity-100" : "scale-95 opacity-0"}`}
            >
              <span className="tape -top-3 left-1/2 -translate-x-1/2" />
              <span className="relative block h-full w-full overflow-hidden">
                <Image src={src} alt="" fill sizes="420px" className="object-cover" />
              </span>
              <span className="absolute bottom-2 left-4 right-4 truncate font-hand text-3xl text-ink">{c.chips[0]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
