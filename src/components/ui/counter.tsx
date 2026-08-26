"use client";

import { useEffect, useRef, useState } from "react";

// Lightweight count-up: an IntersectionObserver triggers a single
// requestAnimationFrame loop once, no animation library needed. This used
// to pull in framer-motion for a one-line easing curve; that's the only
// place in the app that needed it, so removing it here drops the whole
// dependency from the client bundle.
export function Counter({ value, suffix = "" }: { value: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState("0");
  const [visible, setVisible] = useState(false);

  const numeric = parseInt(value.replace(/[^0-9]/g, ""), 10);
  const nonNumericSuffix = value.replace(/[0-9]/g, "");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "-40px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (Number.isNaN(numeric)) {
      setDisplay(value);
      return;
    }
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(String(numeric));
      return;
    }
    const duration = 1400;
    const start = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplay(Math.round(eased * numeric).toString());
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, numeric, value]);

  return (
    <span ref={ref} className={`inline-block transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`}>
      {Number.isNaN(numeric) ? value : display}
      {!Number.isNaN(numeric) ? nonNumericSuffix : ""}
      {suffix}
    </span>
  );
}
