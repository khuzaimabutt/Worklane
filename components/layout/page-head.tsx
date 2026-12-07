import Link from "next/link";
import { cn } from "@/lib/utils/cn";

/** The paper band every inner page opens with, so they read as one site with the homepage. */
export function PageHead({
  title,
  lead,
  crumbs,
  media,
  aside,
  children,
  width = "max-w-7xl",
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  crumbs?: { label: string; href?: string }[];
  /** Sits left of the title, for a portrait. */
  media?: React.ReactNode;
  /** Sits on the right, for a fact slip or the page's main action. */
  aside?: React.ReactNode;
  children?: React.ReactNode;
  width?: string;
}) {
  return (
    <section className="paper border-b border-dashed border-ink/20">
      <div className={cn(width, "mx-auto flex flex-col gap-7 px-4 pb-9 pt-8 sm:px-6 sm:pb-11 sm:pt-10 lg:flex-row lg:items-end lg:justify-between")}>
        <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-center">
          {media}
          <div className="min-w-0 flex-1">
            {crumbs && (
              <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
                {crumbs.map((c, i) => (
                  <span key={c.label} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden className="text-ink-faint">/</span>}
                    {c.href ? <Link href={c.href} className="underline-offset-4 hover:underline">{c.label}</Link> : c.label}
                  </span>
                ))}
              </nav>
            )}
            <h1 className="font-heading text-5xl leading-[0.95] text-ink text-balance sm:text-6xl">{title}</h1>
            {lead && <div className="mt-3 max-w-xl text-base leading-relaxed text-ink-muted">{lead}</div>}
            {children}
          </div>
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </section>
  );
}
