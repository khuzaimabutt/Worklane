"use client";
import { fixThumb } from "@/lib/thumb";
import Image from "next/image";
import { useState } from "react";
import { GigArt } from "./gig-art";

/** Gig image that falls back to the designed placeholder when missing or broken. */
export function GigThumb({
  src,
  title,
  sizes,
  className,
}: {
  src: string | null;
  title: string;
  sizes: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <GigArt title={title} />;
  return (
    <>
      <div className="absolute inset-0 skeleton" aria-hidden />
      <Image src={fixThumb(src)} alt="" fill sizes={sizes} className={className} onError={() => setFailed(true)} />
    </>
  );
}
