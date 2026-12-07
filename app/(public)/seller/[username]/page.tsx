import { notFound } from "next/navigation";
import { MessageCircle, MapPin, Calendar, CheckCircle2, Globe } from "lucide-react";
import { PageHead } from "@/components/layout/page-head";
import { Slip } from "@/components/layout/slip";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SellerLevelBadge } from "@/components/seller/seller-level-badge";
import { RatingStars } from "@/components/ui/rating-stars";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GigCard, type GigCardData } from "@/components/gig/gig-card";
import { SampleNotice } from "@/components/offline/sample-notice";
import { withPublicData, type PublicClient } from "@/lib/offline/public-data";
import { groupPackages, lowestPrice, PACKAGE_COLUMNS } from "@/lib/utils/gig-packages";
import { initials, formatDate } from "@/lib/utils/format";

export const revalidate = 120;

async function loadSeller(sb: PublicClient, username: string) {
  const { data: user } = await sb.from("users").select("*").eq("username", username).single();
  if (!user || !user.is_seller) return null;

  const [{ data: profile }, { data: gigs }, { data: reviews }] = await Promise.all([
    sb.from("seller_profiles").select("*").eq("user_id", user.id).single(),
    sb.from("gigs").select("id, slug, title, thumbnail_url, average_rating, total_reviews").eq("seller_id", user.id).eq("status", "active"),
    sb.from("reviews").select("*").eq("seller_id", user.id).order("created_at", { ascending: false }).limit(10),
  ]);

  if (!profile) return null;
  const gigIds = (gigs ?? []).map((g: any) => g.id);
  const { data: pkgRows } = gigIds.length > 0
    ? await sb.from("gig_packages").select(PACKAGE_COLUMNS).in("gig_id", gigIds)
    : { data: [] as any[] };
  return { user, profile, gigs, reviews, pkgByGig: groupPackages(pkgRows) };
}

export default async function SellerProfilePage({ params }: { params: { username: string } }) {
  const { data, offline } = await withPublicData((sb) => loadSeller(sb, params.username));
  if (!data) notFound();
  const { user, profile, gigs, reviews, pkgByGig } = data;

  const memberSince = new Date(user.created_at).getFullYear();
  const isVerified = (profile as any).is_verified ?? false;

  return (
    <>
      <Navbar />
      {offline && <SampleNotice />}
      <main className="bg-canvas min-h-screen">
        <PageHead
          width="max-w-6xl"
          media={
            <div className="relative w-36 shrink-0 -rotate-2 bg-white p-2 pb-8 shadow-card-hover sm:w-44">
              <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-3" aria-hidden />
              <Avatar className="h-auto w-full aspect-square rounded-none">
                {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.full_name} className="object-cover" />}
                <AvatarFallback className="rounded-none bg-canvas-subtle text-3xl text-ink-muted">{initials(user.full_name)}</AvatarFallback>
              </Avatar>
              <p className="absolute inset-x-0 bottom-1 truncate px-2 text-center font-hand text-xl text-ink">@{user.username}</p>
            </div>
          }
          title={
            <>
              {user.full_name}
              {isVerified && <CheckCircle2 className="ml-2 inline h-6 w-6 text-brand-primary" aria-label="Verified" />}
            </>
          }
          lead={profile.tagline}
          aside={
            <Slip
              rows={[
                ["Rating", profile.average_rating.toFixed(1)],
                ["Orders done", profile.total_orders_completed],
                ["On time", `${profile.on_time_delivery_rate}%`],
                ["Replies", `${profile.response_rate ?? "-"}%`],
              ]}
            />
          }
        >
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-muted">
            <SellerLevelBadge level={profile.seller_level} />
            {user.country && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {user.country}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Member since {memberSince}
            </span>
            <Link
              href={`/messages?with=${profile.user_id}`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 font-semibold text-white transition-colors hover:bg-brand-primary-dark"
            >
              <MessageCircle className="h-4 w-4" />
              Contact {user.full_name.split(" ")[0]}
            </Link>
          </div>
        </PageHead>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
          <Tabs defaultValue="gigs" className="mt-8">
            <TabsList className="mb-6">
              <TabsTrigger value="gigs">Gigs ({gigs?.length ?? 0})</TabsTrigger>
              <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({reviews?.length ?? 0})</TabsTrigger>
              <TabsTrigger value="about">About</TabsTrigger>
            </TabsList>

            <TabsContent value="gigs">
              {!gigs || gigs.length === 0 ? (
                <div className="bg-white border border-line rounded-xl py-16 text-center">
                  <p className="text-sm text-ink-subtle">No active gigs yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
                  {gigs.map((g) => {
                    const card: GigCardData = {
                      id: g.id,
                      slug: g.slug,
                      title: g.title,
                      thumbnail_url: g.thumbnail_url,
                      average_rating: g.average_rating || 0,
                      total_reviews: g.total_reviews || 0,
                      starting_price: lowestPrice(pkgByGig.get(g.id)),
                      packages: pkgByGig.get(g.id) ?? [],
                      seller: {
                        username: user.username,
                        full_name: user.full_name,
                        avatar_url: user.avatar_url,
                        seller_level: profile.seller_level,
                      },
                    };
                    return <GigCard key={g.id} gig={card} />;
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="portfolio">
              {profile.portfolio_items && (profile.portfolio_items as any[]).length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                  {(profile.portfolio_items as any[]).map((p, i) => (
                    <div key={i} className="bg-white border border-line rounded-xl overflow-hidden">
                      <div className="aspect-[5/3] bg-canvas-subtle">
                        {p.image_url && (
                          <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="p-4">
                        <p className="font-medium text-sm text-ink truncate">{p.title}</p>
                        <p className="text-xs text-ink-subtle line-clamp-2 mt-0.5">{p.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-line rounded-xl py-16 text-center">
                  <p className="text-sm text-ink-subtle">No portfolio items yet.</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="reviews">
              <div className="space-y-3">
                {(reviews ?? []).map((r) => (
                  <div key={r.id} className="bg-white border border-line rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <RatingStars value={r.overall_rating} size={14} />
                      <span className="text-xs text-ink-subtle">·</span>
                      <span className="text-xs text-ink-subtle">{formatDate(r.created_at)}</span>
                    </div>
                    <p className="text-sm text-ink leading-relaxed">{r.review_text}</p>
                  </div>
                ))}
                {(reviews ?? []).length === 0 && (
                  <div className="bg-white border border-line rounded-xl py-16 text-center">
                    <p className="text-sm text-ink-subtle">No written reviews yet. The rating above is sample data.</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="about">
              <div className="bg-white border border-line rounded-xl p-6 sm:p-8 space-y-6">
                {profile.description && (
                  <div>
                    <h3 className="font-heading text-base text-ink mb-2">About</h3>
                    <p className="text-sm text-ink leading-relaxed whitespace-pre-line">{profile.description}</p>
                  </div>
                )}
                {profile.skills && profile.skills.length > 0 && (
                  <div>
                    <h3 className="font-heading text-base text-ink mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((s: string) => (
                        <span
                          key={s}
                          className="px-3 h-7 inline-flex items-center bg-canvas-subtle border border-line text-xs font-medium text-ink-muted rounded-full"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {profile.languages && (profile.languages as any[]).length > 0 && (
                  <div>
                    <h3 className="font-heading text-base text-ink mb-3 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-ink-subtle" />
                      Languages
                    </h3>
                    <div className="space-y-1.5">
                      {(profile.languages as any[]).map((l: any, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="text-ink">{l.name ?? l}</span>
                          {l.level && <span className="text-xs text-ink-subtle">{l.level}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </>
  );
}

