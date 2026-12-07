"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

/** The poster paints first. The video is only requested once the page is idle. */
export function HeroFilm() {
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData) return;
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setPlay(true), 600);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);

  return (
    <div className="absolute inset-0" aria-hidden>
      <Image src="/home/hero-poster.webp" alt="" fill priority sizes="100vw" className="object-cover object-[70%_center] lg:object-center" />
      {play && (
        <video
          className={`absolute inset-0 h-full w-full object-cover object-[70%_center] lg:object-center transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
          autoPlay
          muted
          loop
          playsInline
          onPlaying={() => setReady(true)}
        >
          <source src="/home/hero.webm" type="video/webm" />
          <source src="/home/hero.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}
