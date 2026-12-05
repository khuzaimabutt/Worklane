import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseUp } from "@/lib/offline/health";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SampleNotice } from "@/components/offline/sample-notice";
import { sampleClient } from "@/lib/offline/sample-client";
import { calculateOrderPricing, DEFAULT_PLATFORM_SETTINGS } from "@/lib/utils/fee-calculator";
import { DemoOrder } from "./demo-order";

export const metadata = { title: "Demo order | Worklane", robots: { index: false } };

export default async function DemoOrderPage({ searchParams }: { searchParams: { gig?: string; pkg?: string } }) {
  cookies(); // checked per request
  if (await isSupabaseUp()) redirect("/search"); // the demo exists only while the database is unavailable

  const [{ data: gig }, { data: pkg }] = await Promise.all([
    sampleClient.from("gigs").select().eq("id", searchParams.gig).maybeSingle(),
    sampleClient.from("gig_packages").select().eq("id", searchParams.pkg).maybeSingle(),
  ]);
  const valid = gig && pkg && pkg.gig_id === gig.id;

  return (
    <>
      <Navbar />
      <SampleNotice />
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary-dark mb-2">Browser-only demo</p>
        <h1 className="font-heading text-2xl sm:text-3xl text-ink mb-3">Try the order steps</h1>
        <p className="text-sm text-ink-muted leading-relaxed mb-6">
          This walkthrough runs only in your browser. No order is created, nothing is saved or sent to a seller, and no
          payment is taken. Reloading the page starts it again.
        </p>
        {valid ? (
          <DemoOrder
            gigTitle={gig.title}
            gigSlug={gig.slug}
            packageName={pkg.name}
            deliveryDays={Number(pkg.delivery_days)}
            pricing={calculateOrderPricing(Number(pkg.price), 0, DEFAULT_PLATFORM_SETTINGS)}
          />
        ) : (
          <div className="bg-white border border-line rounded-2xl p-6 text-sm text-ink-muted">
            That package is not in the sample data.{" "}
            <Link href="/search" className="font-semibold text-brand-primary-dark hover:underline">Browse services</Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
