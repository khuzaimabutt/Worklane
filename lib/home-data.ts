import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { createClient as createAnonClient } from "@supabase/supabase-js";
import type { GigCardData } from "@/components/gig/gig-card";
import type { CategoryCardData } from "@/components/home/category-card";
import { guardedFetch, isKnownDown } from "@/lib/offline/health";
import { sampleClient } from "@/lib/offline/sample-client";
import type { PublicClient } from "@/lib/offline/public-data";
import { fixThumb } from "@/lib/thumb";
import { groupPackages, lowestPrice, PACKAGE_COLUMNS } from "@/lib/utils/gig-packages";

type FeaturedGig = GigCardData;

export type TopSeller = {
  username: string;
  full_name: string;
  avatar_url: string | null;
  seller_level: "new_seller" | "level_one" | "level_two" | "top_rated";
  rating: number;
  total_orders: number;
  tagline: string | null;
};

const LEADING_VERBS = /^(build|create|design|develop|write|make|code|do|set up|setup|deliver|provide|integrate|convert|turn|fix|launch|be|craft|add|automate|optimize|optimise)\s+/i;
const LEADING_ARTICLES = /^(a|an|the)\s+/i;

/** "I will build a Flutter cross-platform mobile app" becomes "Flutter cross-platform mobile app". Words are only removed, never added. */
function shortenTitle(title: string): string {
  let t = title.trim().replace(/^i\s+will\s+/i, "").replace(LEADING_VERBS, "");
  let prev = "";
  while (prev !== t) {
    prev = t;
    t = t.replace(LEADING_ARTICLES, "");
  }
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : "";
}

async function loadHomeData(sb: PublicClient) {
  try {
    const [{ data: parentCategories }, { count: activeGigs }, { count: verifiedSellers }] = await Promise.all([
      sb.from("categories").select("*").is("parent_id", null).order("sort_order"),
      sb.from("gigs").select("id", { count: "exact", head: true }).eq("status", "active"),
      sb.from("users").select("id", { count: "exact", head: true }).eq("is_seller", true),
    ]);

    const [{ data: subCategories }, { data: activeRows }] = await Promise.all([
      sb.from("categories").select("id, name, parent_id, sort_order, is_active").not("parent_id", "is", null).order("sort_order"),
      sb
        .from("gigs")
        .select("id, title, category_id, thumbnail_url")
        .eq("status", "active")
        .order("total_orders", { ascending: false })
        .order("title"),
    ]);

    const { data: gigRows } = await sb
      .from("gigs")
      .select("id, slug, title, thumbnail_url, average_rating, total_reviews, seller_id")
      .eq("status", "active")
      .order("total_orders", { ascending: false })
      .limit(8);

    const { data: topSellerRows } = await sb
      .from("seller_profiles")
      .select("user_id, seller_level, average_rating, total_orders_completed, tagline")
      .order("average_rating", { ascending: false })
      .limit(4);

    const sellerIdsForGigs = Array.from(new Set((gigRows ?? []).map((g: any) => g.seller_id)));
    const sellerIdsForTop = (topSellerRows ?? []).map((s: any) => s.user_id);
    const allSellerIds = Array.from(new Set([...sellerIdsForGigs, ...sellerIdsForTop]));
    const activeGigIds = (activeRows ?? []).map((g: any) => g.id);

    const [{ data: users }, { data: profiles }, { data: packages }] = await Promise.all([
      allSellerIds.length > 0
        ? sb.from("users").select("id, username, full_name, avatar_url").in("id", allSellerIds)
        : Promise.resolve({ data: [] as any[] }),
      sellerIdsForGigs.length > 0
        ? sb.from("seller_profiles").select("user_id, seller_level").in("user_id", sellerIdsForGigs)
        : Promise.resolve({ data: [] as any[] }),
      activeGigIds.length > 0
        ? sb.from("gig_packages").select(PACKAGE_COLUMNS).in("gig_id", activeGigIds)
        : Promise.resolve({ data: [] as any[] }),
    ]);

    const userById = new Map((users ?? []).map((u: any) => [u.id, u]));
    const profileById = new Map((profiles ?? []).map((p: any) => [p.user_id, p]));
    const pkgByGig = groupPackages(packages);
    const minPriceByGig = new Map<string, number>();
    Array.from(pkgByGig.entries()).forEach(([id, list]) => minPriceByGig.set(id, lowestPrice(list)));

    // Per-category numbers, all from the database: active gig count, cheapest package, example chips.
    const parentOf = new Map<string, string>();
    for (const sc of subCategories ?? []) parentOf.set((sc as any).id, (sc as any).parent_id);
    const topIdOf = (id: string) => parentOf.get(id) ?? id;
    const countByCat = new Map<string, number>();
    const minPriceByCat = new Map<string, number>();
    const titlesByCat = new Map<string, string[]>();
    const thumbsByCat = new Map<string, string[]>();
    for (const g of activeRows ?? []) {
      const cid = topIdOf((g as any).category_id);
      countByCat.set(cid, (countByCat.get(cid) ?? 0) + 1);
      const gp = minPriceByGig.get((g as any).id);
      if (gp != null) minPriceByCat.set(cid, Math.min(minPriceByCat.get(cid) ?? Infinity, gp));
      titlesByCat.set(cid, [...(titlesByCat.get(cid) ?? []), (g as any).title]);
      const thumb = fixThumb((g as any).thumbnail_url as string | null);
      if (thumb) thumbsByCat.set(cid, [...(thumbsByCat.get(cid) ?? []), thumb].slice(0, 2));
    }
    const categoryCards: CategoryCardData[] = (parentCategories ?? []).map((c: any) => {
      const subs = (subCategories ?? [])
        .filter((sc: any) => sc.parent_id === c.id && sc.is_active !== false)
        .slice(0, 3)
        .map((sc: any) => sc.name as string);
      const examples = (titlesByCat.get(c.id) ?? []).map(shortenTitle).filter(Boolean).slice(0, 2);
      return {
        id: c.id,
        slug: c.slug,
        name: c.name,
        count: countByCat.get(c.id) ?? 0,
        minPrice: minPriceByCat.get(c.id) ?? null,
        chips: [...subs, ...examples.filter((e) => !subs.includes(e))].slice(0, 3),
        thumbs: thumbsByCat.get(c.id) ?? [],
      };
    });

    const featuredGigs: FeaturedGig[] = (gigRows ?? []).map((g: any) => {
      const u = userById.get(g.seller_id) as any;
      const p = profileById.get(g.seller_id) as any;
      return {
        id: g.id,
        slug: g.slug,
        title: g.title,
        thumbnail_url: g.thumbnail_url,
        average_rating: g.average_rating ?? 0,
        total_reviews: g.total_reviews ?? 0,
        starting_price: minPriceByGig.get(g.id) ?? 0,
        packages: pkgByGig.get(g.id) ?? [],
        seller: {
          username: u?.username ?? "seller",
          full_name: u?.full_name ?? "Seller",
          avatar_url: u?.avatar_url ?? null,
          seller_level: p?.seller_level ?? "new_seller",
        },
      };
    });

    const topSellers: TopSeller[] = (topSellerRows ?? []).map((s: any) => {
      const u = userById.get(s.user_id) as any;
      return {
        username: u?.username ?? s.user_id,
        full_name: u?.full_name ?? "Top Seller",
        avatar_url: u?.avatar_url ?? null,
        seller_level: s.seller_level,
        rating: s.average_rating ?? 0,
        total_orders: s.total_orders_completed ?? 0,
        tagline: s.tagline ?? null,
      };
    });

    return {
      categories: parentCategories ?? [],
      categoryCards,
      activeGigs: activeGigs ?? 0,
      verifiedSellers: verifiedSellers ?? 0,
      featuredGigs,
      topSellers,
    };
  } catch {
    return { categories: [], categoryCards: [] as CategoryCardData[], activeGigs: 0, verifiedSellers: 0, featuredGigs: [], topSellers: [] };
  }
}

export type HomeData = Awaited<ReturnType<typeof loadHomeData>>;

/** Only a complete, live result is cached. Anything else throws, so it is never stored. */
const loadLive = unstable_cache(
  async (): Promise<HomeData> => {
    let failed = false;
    const sb = createAnonClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: guardedFetch(() => (failed = true)) },
    });
    const data = await loadHomeData(sb as unknown as PublicClient);
    if (failed || data.categoryCards.length === 0) throw new Error("home data unavailable");
    return data;
  },
  ["home-data-v1"],
  { revalidate: 3600 },
);

export async function getHomeData(): Promise<{ data: HomeData; offline: boolean }> {
  cookies(); // keeps the page rendered per request, so sample data is never baked in at build time
  if (!isKnownDown()) {
    try {
      return { data: await loadLive(), offline: false };
    } catch {
      // fall through to the bundled sample data
    }
  }
  return { data: await loadHomeData(sampleClient as unknown as PublicClient), offline: true };
}
