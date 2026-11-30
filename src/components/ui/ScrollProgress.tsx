"use client";
import { useEffect, useState } from "react";

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const el = document.documentElement;
      const pct = el.scrollTop / (el.scrollHeight - el.clientHeight);
      setProgress(isNaN(pct) ? 0 : Math.min(pct, 1));
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <div
      data-testid="scroll-progress"
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[2px] z-[70] origin-left pointer-events-none"
      style={{
        background: "var(--grad)",
        transform: `scaleX(${progress})`,
      }}
    />
  );
}
