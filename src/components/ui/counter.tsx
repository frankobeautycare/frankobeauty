"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, animate } from "framer-motion";

export function Counter({ value, suffix = "" }: { value: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState("0");

  const numeric = parseInt(value.replace(/[^0-9]/g, ""), 10);
  const nonNumericSuffix = value.replace(/[0-9]/g, "");

  useEffect(() => {
    if (!inView) return;
    if (Number.isNaN(numeric)) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, numeric, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v).toString()),
    });
    return () => controls.stop();
  }, [inView, numeric, value]);

  return (
    <motion.span ref={ref} initial={{ opacity: 0, y: 8 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5 }}>
      {Number.isNaN(numeric) ? value : display}
      {!Number.isNaN(numeric) ? nonNumericSuffix : ""}
      {suffix}
    </motion.span>
  );
}
