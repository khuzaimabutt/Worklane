import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export type InfoSection = { heading: string; body: string };

export function InfoPage({ title, intro, sections }: { title: string; intro: string; sections: InfoSection[] }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-line bg-canvas">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary-dark mb-3">
              Portfolio demonstration
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl text-ink text-balance mb-4">{title}</h1>
            <p className="text-base text-ink-muted leading-relaxed">{intro}</p>
          </div>
        </section>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-heading text-xl text-ink mb-2">{s.heading}</h2>
              <p className="text-sm text-ink-muted leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
