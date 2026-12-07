"use client";
import { useState } from "react";
import { RatingStars } from "@/components/ui/rating-stars";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { fromNow, initials } from "@/lib/utils/format";
import type { Review } from "@/types/database.types";

export type ReviewAuthor = { id: string; full_name: string; avatar_url: string | null };

export function ReviewsSection({
  reviews,
  authors = [],
  averageRating,
}: {
  reviews: Review[];
  authors?: ReviewAuthor[];
  /** The listing's stored rating, shown only while nobody has written a review. */
  averageRating: number;
}) {
  const [visible, setVisible] = useState(5);
  const count = reviews.length;
  const average = count ? reviews.reduce((s, r) => s + r.overall_rating, 0) / count : averageRating;

  return (
    <section className="border-t border-dashed border-ink/25 pt-8">
      <h2 className="font-heading text-3xl mb-4">Reviews</h2>

      <div className="mb-6 flex items-center gap-4">
        <p className="font-heading text-6xl leading-none">{average.toFixed(1)}</p>
        <div>
          <RatingStars value={average} size={18} />
          <p className="mt-1 text-sm text-ink-muted">
            {count ? `${count} written ${count === 1 ? "review" : "reviews"}` : "Sample rating. Written reviews appear here after a completed order."}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {reviews.slice(0, visible).map((r) => {
          const author = authors.find((a) => a.id === r.buyer_id);
          const name = author?.full_name ?? "Buyer";
          return (
            <article key={r.id} className="border border-line bg-white p-5">
              <div className="flex items-center gap-3 mb-3">
                <Avatar className="w-9 h-9 shrink-0">
                  {author?.avatar_url && <AvatarImage src={author.avatar_url} />}
                  <AvatarFallback className="text-xs">{initials(name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{name}</p>
                  <p className="text-xs text-ink-subtle" suppressHydrationWarning>{fromNow(r.created_at)}</p>
                </div>
                <RatingStars value={r.overall_rating} size={13} />
              </div>
              <p className="text-sm leading-relaxed text-ink">{r.review_text}</p>
              {r.seller_response && (
                <div className="mt-3 border-l-2 border-line-strong pl-4">
                  <p className="mb-1 text-xs font-medium text-ink-subtle">Seller&apos;s reply</p>
                  <p className="text-sm text-ink-muted">{r.seller_response}</p>
                </div>
              )}
            </article>
          );
        })}
        {visible < count && (
          <button onClick={() => setVisible(count)} className="text-sm font-semibold text-brand-primary underline underline-offset-4">
            Show all {count} reviews
          </button>
        )}
      </div>
    </section>
  );
}
