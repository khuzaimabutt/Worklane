import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { PageHead } from "@/components/layout/page-head";
import { Slip } from "@/components/layout/slip";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { GigCard, type GigCardData } from "@/components/gig/gig-card";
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

const PHOTOS: Record<string, string> = {
  "web-development": "/home/cat-web.webp",
  "mobile-development": "/home/cat-mobile.webp",
  "design-creative": "/home/cat-design.webp",
  "ai-automation": "/home/cat-ai.webp",
};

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
        <PageHead
          crumbs={[{ label: "Home", href: "/" }, { label: category.name }]}
          title={category.name}
          lead={category.description ?? "Every service here shows its price and delivery time up front."}
          aside={
            gigs.length > 0 && (
              <div className="flex items-end gap-8">
                {PHOTOS[category.slug] && (
                  <div className="relative hidden -rotate-2 bg-white p-2 shadow-card-hover xl:block">
                    <span className="tape -top-3 left-8 -rotate-6" aria-hidden />
                    <Image src={PHOTOS[category.slug]} alt="" width={220} height={150} className="h-36 w-52 object-cover" />
                  </div>
                )}
                <Slip
                  rows={[
                    ["Services", gigs.length],
                    ...(fromPrice > 0 ? [["From", `$${Math.round(fromPrice)}`] as [string, string]] : []),
                    ...(fastest > 0 ? [["Fastest", `${fastest} ${fastest === 1 ? "day" : "days"}`] as [string, string]] : []),
                  ]}
                />
              </div>
            )
          }
        />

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
          {gigs.length > 0 && (
            <p className="text-sm text-ink-subtle mb-5">
              {gigs.length} {gigs.length === 1 ? "service" : "services"} available
            </p>
          )}
          {!gigRows || gigRows.length === 0 ? (
            <div className="relative mx-auto max-w-md -rotate-1 bg-white p-8 text-center shadow-card-hover">
              <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-3" aria-hidden />
              <p className="font-heading text-3xl text-ink">No services here yet.</p>
              <p className="mt-2 text-sm text-ink-muted">This category is open for the first seller.</p>
              <Link href="/search" className="mt-5 inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-white">
                Browse all services
              </Link>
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
