import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerProfileLoading() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <div className="paper border-b border-dashed border-ink/20">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 pb-11 pt-10 sm:flex-row sm:items-center sm:px-6">
            <Skeleton className="h-44 w-36 shrink-0 sm:w-44" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-12 w-64 max-w-full" />
              <Skeleton className="h-4 w-full max-w-md" />
              <Skeleton className="h-10 w-40 rounded-full" />
            </div>
          </div>
        </div>
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 py-8 sm:gap-5 sm:px-6 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5]" />
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
