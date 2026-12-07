import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { SearchAutocomplete } from "@/components/search/search-autocomplete";
import { HeroFilm } from "./hero-film";

export function Hero() {
  return (
    <section className="relative isolate z-10 flex min-h-[calc(100svh-4rem)] flex-col justify-end bg-ink text-white">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <HeroFilm />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/60 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-28">
        <h1 className="font-heading !text-white text-[3.4rem] leading-[0.95] sm:text-[5rem] lg:text-[7rem] rise">
          Hire the specialist.
          <br />
          <em className="italic">Skip the guesswork.</em>
        </h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg rise rise-1">
          Fixed-scope services with the price, delivery date and revisions agreed before you pay.
        </p>
        <div className="mt-7 max-w-xl text-ink rise rise-2">
          <SearchAutocomplete size="lg" placeholder="Try landing page, logo or chatbot" />
        </div>
        <Link
          href="#make-an-order"
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline decoration-white/40 underline-offset-[6px] hover:decoration-white rise rise-3"
        >
          Or try an order yourself <ArrowDown className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <div className="torn-bottom" aria-hidden />
    </section>
  );
}
