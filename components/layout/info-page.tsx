import { PageHead } from "@/components/layout/page-head";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export type InfoSection = { heading: string; body: string };

export function InfoPage({ title, intro, sections }: { title: string; intro: string; sections: InfoSection[] }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <PageHead width="max-w-3xl" title={title} lead={intro} />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-heading text-3xl text-ink mb-2">{s.heading}</h2>
              <p className="text-base text-ink-muted leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
