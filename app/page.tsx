import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GigCard, GigCardSkeleton } from "@/components/gig/gig-card";
import { SampleNotice } from "@/components/offline/sample-notice";
import { CategoryIndex } from "@/components/home/category-index";
import { Hero } from "@/components/home/hero";
import { People } from "@/components/home/people";
import { StudioBanner } from "@/components/home/studio-banner";
import { OrderStory } from "@/components/story/order-story";
import { getHomeData } from "@/lib/home-data";

export default async function HomePage() {
  const { data, offline } = await getHomeData();
  // Empty categories are not shown: a "be the first seller" tile reads as an unfinished site.
  const categories = data.categoryCards.filter((c) => c.count > 0);

  return (
    <>
      <Navbar />
      {offline && <SampleNotice />}
      <main id="main">
        <Hero />
        <OrderStory />

        {categories.length > 0 && (
          <section id="categories" className="scroll-mt-20 py-16 sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <SectionHead title="Browse by category" link={{ href: "/search", label: "Browse all services" }} />
              <CategoryIndex categories={categories} />
            </div>
          </section>
        )}

        <section className="border-t border-line py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHead title="Popular right now" link={{ href: "/search?sort=best_selling", label: "See all" }} />
            <div className="swipe-strip">
              {data.featuredGigs.length === 0
                ? Array.from({ length: 4 }).map((_, i) => <GigCardSkeleton key={i} />)
                : data.featuredGigs.slice(0, 4).map((g) => <GigCard key={g.id} gig={g} />)}
            </div>
            <p className="mt-3 text-xs text-ink-subtle sm:hidden" aria-hidden>Swipe sideways for more</p>
          </div>
        </section>

        <People sellers={data.topSellers} />
        <StudioBanner />
      </main>
      <Footer />
    </>
  );
}

function SectionHead({ title, link }: { title: string; link: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <h2 className="font-heading text-4xl text-ink sm:text-6xl">{title}</h2>
      <Link
        href={link.href}
        className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-[6px] transition-colors hover:decoration-ink"
      >
        {link.label}
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </div>
  );
}
