import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseUp } from "@/lib/offline/health";
import { CloudOff } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata = { title: "Sign-in unavailable | Worklane", robots: { index: false } };

export default async function UnavailablePage() {
  cookies(); // checked per request
  if (await isSupabaseUp()) redirect("/");

  return (
    <>
      <Navbar />
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
        <CloudOff className="w-12 h-12 mx-auto mb-5 text-brand-primary-dark" aria-hidden />
        <h1 className="font-heading text-2xl sm:text-3xl text-ink mb-3">Sign-in is unavailable right now</h1>
        <p className="text-sm sm:text-base text-ink-muted leading-relaxed mb-8">
          This demo cannot reach its database, so accounts, ordering, messages and dashboards are switched off. You can
          still browse the sample services.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/search" className="btn-primary justify-center">Browse services</Link>
          <Link href="/" className="btn-secondary justify-center">Back to home</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
