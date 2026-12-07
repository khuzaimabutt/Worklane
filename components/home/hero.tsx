import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { SearchAutocomplete } from "@/components/search/search-autocomplete";
import { HeroFilm } from "./hero-film";
import { Invite } from "./invite";

const Line = ({ children, delay }: { children: React.ReactNode; delay: string }) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <span className="line-up block" style={{ animationDelay: delay }}>
      {children}
    </span>
  </span>
);

export function Hero() {
  return (
    <section className="relative isolate z-10 flex min-h-[calc(100svh-4rem)] flex-col justify-center bg-ink text-white">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <HeroFilm />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          <h1 className="font-heading !text-white text-[3.4rem] leading-[0.95] sm:text-[5rem] lg:text-[4.4rem] xl:text-[5.6rem] 2xl:text-[7rem]">
            <Line delay="0.05s">Hire the specialist.</Line>
            <Line delay="0.2s">
              <em className="italic text-[#F4C542]">Skip the guesswork.</em>
            </Line>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg rise rise-1">
            Fixed-scope services with the price, delivery date and revisions agreed before you pay.
          </p>
          <div className="mt-7 max-w-xl text-ink rise rise-2">
            <SearchAutocomplete size="lg" placeholder="Try landing page, logo or chatbot" />
          </div>
          <Link
            href="#make-an-order"
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline decoration-white/40 underline-offset-[6px] hover:decoration-white rise rise-3 lg:hidden"
          >
            Or hire someone for Sana, our demo baker <ArrowDown className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div className="hidden lg:block [@media(max-height:760px)]:[zoom:0.82]">
          <Invite />
        </div>
      </div>
      <div className="torn-bottom" aria-hidden />
    </section>
  );
}
