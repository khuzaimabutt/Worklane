import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";

/** The first screen hands the visitor the story: Sana needs help, you hire for her. */
export function Invite() {
  return (
    <div className="relative mx-auto w-[16rem] rise rise-2 xl:w-[19rem]">
      <div className="relative rotate-3 bg-white p-3 pb-14 shadow-2xl">
        <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" aria-hidden />
        <Image src="/home/sana-print.webp" alt="Sana in her bakery" width={640} height={736} sizes="300px" priority className="aspect-[4/4.2] w-full object-cover object-top" />
        <p className="absolute bottom-3 left-4 font-hand text-3xl leading-none text-ink">Sana, home baker</p>
      </div>
      <div className="relative mt-1 ml-0 w-60 xl:ml-[-4.5rem] xl:w-64 -rotate-3 bg-[#FFF3A8] p-4 text-ink shadow-xl">
        <span className="tape -top-3 right-6 rotate-6" aria-hidden />
        <p className="font-hand text-[1.65rem] leading-7">&ldquo;I need a website before Eid. Can you hire someone for me?&rdquo;</p>
        <Link href="#make-an-order" className="mt-3 inline-flex h-11 items-center gap-2 rounded-full bg-brand-accent px-5 text-sm font-semibold text-white hover:bg-brand-accent-dark">
          Yes, help Sana <ArrowDown className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
