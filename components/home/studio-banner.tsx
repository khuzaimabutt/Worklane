import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function StudioBanner() {
  return (
    <section className="relative isolate flex min-h-[26rem] items-center overflow-hidden bg-ink text-white sm:min-h-[34rem]">
      <Image src="/home/studio.webp" alt="" fill sizes="100vw" className="-z-10 object-cover" />
      <div className="absolute inset-0 -z-10 bg-ink/65" aria-hidden />
      <div className="torn-top" aria-hidden />
      <div className="mx-auto w-full max-w-7xl px-4 py-16 text-center sm:px-6">
        <h2 className="font-heading !text-white text-5xl leading-[0.98] sm:text-7xl">
          Package your skills.
          <br />
          <em className="italic">Be someone&apos;s Bilal.</em>
        </h2>
        <p className="mx-auto mt-4 max-w-md text-white/85">Publish three tiers and answer buyers in chat. Payouts are simulated in this demo.</p>
        <Link href="/become-seller" className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-ink hover:bg-canvas">
          Become a seller <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
