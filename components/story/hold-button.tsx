"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

/**
 * Press and hold to confirm. A short tap arms the button instead, and a second tap
 * confirms, so it also works with touch and screen readers.
 */
export function HoldButton({ ms = 1200, label, onDone }: { ms?: number; label: string; onDone: () => void }) {
  const [holding, setHolding] = useState(false);
  const [armed, setArmed] = useState(false);
  const timer = useRef(0);
  const pressed = useRef(false);
  const armedAt = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const cancel = () => {
    window.clearTimeout(timer.current);
    pressed.current = false;
    setHolding(false);
  };
  const finish = () => {
    cancel();
    armedAt.current = 0;
    setArmed(false);
    onDone();
  };
  const tap = () => {
    // 400 ms guard: a double click must not count as arm plus confirm.
    if (armedAt.current && Date.now() - armedAt.current > 400) return finish();
    if (!armedAt.current) {
      armedAt.current = Date.now();
      setArmed(true);
    }
  };
  const start = () => {
    if (pressed.current) return;
    pressed.current = true;
    setHolding(true);
    timer.current = window.setTimeout(finish, ms);
  };
  const release = () => {
    if (!pressed.current) return;
    cancel();
    tap();
  };
  const isHoldKey = (e: KeyboardEvent) => e.key === "Enter" || e.key === " ";

  return (
    <button
      type="button"
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={release}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isHoldKey(e)) return;
        e.preventDefault();
        if (!e.repeat) start();
      }}
      onKeyUp={(e) => {
        if (!isHoldKey(e)) return;
        e.preventDefault();
        release();
      }}
      onClick={(e: MouseEvent) => {
        // detail 0 is an assistive technology click with no pointer or key events.
        if (e.detail === 0 && !pressed.current) tap();
      }}
      className="relative inline-flex h-14 min-w-[17rem] select-none touch-none items-center justify-center overflow-hidden rounded-full bg-brand-primary px-8 text-base font-semibold text-white shadow-card-hover focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-brand-accent"
        style={{ width: holding ? "100%" : "0%", transition: holding ? `width ${ms}ms linear` : "width 150ms" }}
      />
      <span className="relative">{armed && !holding ? "Tap again to release" : label}</span>
    </button>
  );
}
