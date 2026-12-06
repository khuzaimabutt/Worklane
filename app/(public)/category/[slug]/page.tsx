import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GigCard, GigCardSkeleton, type GigCardData } from "@/components/gig/gig-card";
import { groupPackages, lowestPrice, PACKAGE_COLUMNS } from "@/lib/utils/gig-packages";
import { SampleNotice } from "@/components/offline/sample-notice";
import { withPublicData, type PublicClient } from "@/lib/offline/public-data";

export const revalidate = 300;

async function loadCategory(sb: PublicClient, slug: string) {
  const { data: category } = await sb.from("categories").select("*").eq("slug", slug).single();
  if (!category) return null;

  const { data: subcategories } = await sb
    .from("categories")
    .select("id, name, slug")
    .eq("parent_id", category.id)
    .order("sort_order");

  const { data: gigRows } = await sb
    .from("gigs")
    .select("id, slug, title, thumbnail_url, average_rating, total_reviews, seller_id")
    .eq("category_id", category.id)
    .eq("status", "active")
    .order("total_orders", { ascending: false })
    .limit(24);

  const sellerIds = Array.from(new Set((gigRows ?? []).map((g: any) => g.seller_id)));
  const gigIds = (gigRows ?? []).map((g: any) => g.id);
  const [{ data: users }, { data: profiles }, { data: packages }] = await Promise.all([
    sellerIds.length > 0
      ? sb.from("users").select("id, username, full_name, avatar_url").in("id", sellerIds)
      : Promise.resolve({ data: [] as any[] }),
    sellerIds.length > 0
      ? sb.from("seller_profiles").select("user_id, seller_level").in("user_id", sellerIds)
      : Promise.resolve({ data: [] as any[] }),
    gigIds.length > 0
      ? sb.from("gig_packages").select(PACKAGE_COLUMNS).in("gig_id", gigIds)
      : Promise.resolve({ data: [] as any[] }),
  ]);
  const userById = new Map((users ?? []).map((u: any) => [u.id, u]));
  const profileById = new Map((profiles ?? []).map((p: any) => [p.user_id, p]));
  const pkgByGig = groupPackages(packages);

  const gigs: GigCardData[] = (gigRows ?? []).map((g: any) => {
    const u = userById.get(g.seller_id) as any;
    const p = profileById.get(g.seller_id) as any;
    return {
      id: g.id,
      slug: g.slug,
      title: g.title,
      thumbnail_url: g.thumbnail_url,
      average_rating: g.average_rating || 0,
      total_reviews: g.total_reviews || 0,
      starting_price: lowestPrice(pkgByGig.get(g.id)),
      packages: pkgByGig.get(g.id) ?? [],
      seller: {
        username: u?.username ?? "seller",
        full_name: u?.full_name ?? "Seller",
        avatar_url: u?.avatar_url ?? null,
        seller_level: p?.seller_level ?? "new_seller",
      },
    };
  });

  return { category, subcategories, gigRows, gigs };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const { data, offline } = await withPublicData((sb) => loadCategory(sb, params.slug));
  if (!data) notFound();
  const { category, subcategories, gigRows, gigs } = data;
  const prices = gigs.map((g) => g.starting_price).filter((n) => n > 0);
  const fromPrice = prices.length ? Math.min(...prices) : 0;
  const days = gigs.flatMap((g) => (g.packages ?? []).map((p) => p.delivery_days)).filter((n) => n > 0);
  const fastest = days.length ? Math.min(...days) : 0;

  return (
    <>
      <Navbar />
      {offline && <SampleNotice />}
      <main>
        <section className="relative bg-brand-primary text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-14 sm:pt-10 sm:pb-16 grid lg:grid-cols-[1fr_auto] gap-8 items-end">
            <div>
              <nav aria-label="Breadcrumb" className="text-xs text-white/70 mb-4 flex items-center gap-1.5">
                <Link href="/" className="hover:text-white transition-colors">Home</Link>
                <ChevronRight className="w-3 h-3 text-white/50" />
                <span className="text-white">{category.name}</span>
              </nav>
              <h1 className="font-heading text-3xl sm:text-5xl !text-white mb-3 text-balance leading-[1.05]">{category.name}</h1>
              <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                {category.description ?? `Browse ${gigs.length} services in ${category.name}.`}
              </p>
            </div>
            {gigs.length > 0 && (
              <dl className="grid grid-cols-3 gap-2 sm:gap-3 lg:w-[420px]">
                <Tile label={gigs.length === 1 ? "Service" : "Services"} value={String(gigs.length)} tone="bg-white text-ink" />
                {fromPrice > 0 && <Tile label="Lowest price" value={`$${Math.round(fromPrice)}`} tone="bg-brand-accent text-white" />}
                {fastest > 0 && <Tile label="Fastest delivery" value={`${fastest} ${fastest === 1 ? "day" : "days"}`} tone="bg-ink text-white" />}
              </dl>
            )}
          </div>
          <svg className="absolute bottom-0 left-0 w-full h-6 sm:h-10 text-canvas" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
            <path d="M0 10 Q50 -4 100 10 Z" fill="currentColor" />
          </svg>
        </section>

        {subcategories && subcategories.length > 0 && (
          <div className="border-b border-line bg-white sticky top-16 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex gap-2 overflow-x-auto scrollbar-hide">
              {subcategories.map((s) => (
                <Link
                  key={s.id}
                  href={`/category/${s.slug}`}
                  className="whitespace-nowrap inline-flex items-center h-8 px-3 rounded-full bg-white border border-line-strong text-xs font-medium text-ink-muted hover:border-brand-primary hover:text-brand-primary-dark hover:bg-brand-primary-50 transition-colors"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <p className="text-sm text-ink-subtle mb-5">
            {gigs.length} {gigs.length === 1 ? "service" : "services"} available
          </p>
          {!gigRows || gigRows.length === 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {Array.from({ length: 8 }).map((_, i) => <GigCardSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {gigs.map((g) => <GigCard key={g.id} gig={g} />)}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function Tile({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className={`rounded-2xl p-3 sm:p-4 ${tone}`}>
      <dd className="font-display text-2xl sm:text-4xl leading-none tabular-nums">{value}</dd>
      <dt className="mt-2 text-xs font-medium opacity-85">{label}</dt>
    </div>
  );
}
