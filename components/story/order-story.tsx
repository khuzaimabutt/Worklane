"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import { initialStory, reduce, type Action, type Phase } from "@/lib/story/order-story";
import { MoneyTrail } from "./money-trail";
import { Receipt } from "./receipt";
import { Stage, type StepNo } from "./stage";

const STEPS: { n: StepNo; kicker: string; title: string; text: string; needs?: Phase }[] = [
  { n: 1, kicker: "The brief", title: "Sana needs a website before Eid.", text: "She runs a small bakery. You are going to hire someone for her. Scroll to begin." },
  { n: 2, kicker: "The match", title: "Pick a package, not a guess.", text: "Choose one. The price and delivery date print on your receipt." },
  { n: 3, kicker: "The deal", title: "Your money waits in escrow.", text: "Accept the offer. Bilal can see the money is there, but cannot touch it yet.", needs: "offered" },
  { n: 4, kicker: "The work", title: "Bilal ships early.", text: "Progress, messages and files stay inside the order.", needs: "held" },
  { n: 5, kicker: "The handover", title: "Happy? Release it.", text: "Only you can release the money.", needs: "delivered" },
];

/** One coloured sheet of paper per step, behind the stage. */
const SHEETS = [
  { color: "#F1D3C0", tilt: "-rotate-3" },
  { color: "#D8E6D2", tilt: "rotate-2" },
  { color: "#C9DDD6", tilt: "-rotate-2" },
  { color: "#F5E3A8", tilt: "rotate-3" },
  { color: "#EFC9B8", tilt: "-rotate-1" },
];

const ORDER: Phase[] = ["choosing", "offered", "held", "delivered", "released"];
const behind = (have: Phase, need?: Phase) => !!need && ORDER.indexOf(have) < ORDER.indexOf(need);

export function OrderStory() {
  const [story, dispatch] = useReducer(reduce, initialStory);
  const [active, setActive] = useState<StepNo>(1);
  const panels = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step) as StepNo);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    panels.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // The work happens on its own once the money is held and the visitor reaches it.
  useEffect(() => {
    if (active >= 4 && story.phase === "held") dispatch({ type: "deliver" });
  }, [active, story.phase]);

  /** Fills in whatever the visitor scrolled past, so no step is a dead end. */
  const catchUp = (need: Phase) => {
    const steps: Action[] = [{ type: "choose", pkg: story.pkg ?? "standard" }, { type: "accept" }, { type: "deliver" }];
    steps.slice(0, ORDER.indexOf(need)).forEach(dispatch);
  };

  const restart = (a: Action) => {
    dispatch(a);
    if (a.type === "reset") panels.current[1]?.scrollIntoView({ block: "center" });
  };

  return (
    <section id="make-an-order" aria-labelledby="story-title" className="paper scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24">
        <h2 id="story-title" className="font-heading text-4xl text-ink sm:text-6xl">
          Make one order happen. <em className="italic">You are the client.</em>
        </h2>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.6fr)] lg:gap-10 lg:motion-reduce:block">
        <div className="lg:motion-safe:pb-[14vh]">
          {STEPS.map((s, i) => (
            <article
              key={s.n}
              data-step={s.n}
              ref={(el) => {
                panels.current[i] = el;
              }}
              className="flex flex-col justify-center py-12 lg:motion-safe:min-h-[85vh]"
            >
              <p className="font-mono text-sm text-brand-accent">
                {s.n} / 5&ensp;{s.kicker}
              </p>
              <h3 className="mt-3 font-heading text-5xl leading-[0.98] text-ink lg:text-6xl">{s.title}</h3>
              <p className="mt-4 max-w-sm text-base text-ink-muted">{s.text}</p>
              {behind(story.phase, s.needs) && (
                <button
                  type="button"
                  onClick={() => catchUp(s.needs!)}
                  className="mt-4 w-fit min-h-[44px] text-left text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-[6px] hover:decoration-ink"
                >
                  Skipped ahead? Do the earlier steps for me
                </button>
              )}
              {/* Phones and reduced motion: the stage sits under its own step */}
              <div className="mt-8 flex flex-col items-center gap-8 lg:motion-safe:hidden">
                <Stage step={s.n} story={story} dispatch={restart} />
                {s.n === 5 && <Receipt story={story} live={active === s.n} />}
              </div>
            </article>
          ))}
        </div>

        <div className="hidden lg:motion-safe:block">
          <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col py-4">
            <div className="mx-auto w-full max-w-md shrink-0">
              <MoneyTrail story={story} />
            </div>
            <div className="story-fit flex min-h-0 flex-1 items-center justify-between gap-6">
            <div className="relative flex min-w-0 flex-1 items-center justify-center self-stretch">
              <div
                aria-hidden
                className={`absolute inset-x-0 bottom-[7%] top-[7%] shadow-card transition-all duration-700 motion-reduce:transition-none ${SHEETS[active - 1].tilt}`}
                style={{ backgroundColor: SHEETS[active - 1].color }}
              >
                <span className="tape -top-3 left-[12%] -rotate-6" />
                <span className="tape -bottom-3 right-[10%] -rotate-3" />
                <span className="absolute -bottom-6 left-3 select-none font-heading text-[15rem] italic leading-none text-ink/[0.09]">{active}</span>
              </div>
              <div key={active} className="relative flex w-full animate-fade-in justify-center px-6">
                <Stage step={active} story={story} dispatch={restart} />
              </div>
            </div>
            <div className="w-[17rem] shrink-0">
              <Receipt story={story} />
            </div>
            </div>
          </div>
        </div>
      </div>

      {/* Phones and reduced motion: the money trail stays at the bottom while you are in the story */}
      <div className="sticky bottom-0 z-30 border-t border-line-strong bg-canvas/95 px-4 pb-2 pt-2 backdrop-blur lg:motion-safe:hidden">
        <div className="mx-auto max-w-md">
          <MoneyTrail story={story} />
        </div>
      </div>
    </section>
  );
}
